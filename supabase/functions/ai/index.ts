import { generateObject, generateText } from 'ai'
import { createGoogleGenerativeAI } from '@ai-sdk/google'
import { createGroq } from '@ai-sdk/groq'
import { createClient } from '@supabase/supabase-js'
import { SpeechInputSchema, SpeechQuotaError, synthesize } from './speech.ts'
import { ChatInputSchema, chatSystemPrompt, tasks, type TaskName } from './tasks.ts'

// Secretos: GEMINI_API_KEY y GROQ_API_KEY (supabase secrets set ...).
// SUPABASE_URL y SUPABASE_ANON_KEY los inyecta Supabase automáticamente.

const google = createGoogleGenerativeAI({ apiKey: Deno.env.get('GEMINI_API_KEY') })
const groq = createGroq({ apiKey: Deno.env.get('GROQ_API_KEY') })

const models = {
  gemini: google(Deno.env.get('GEMINI_MODEL') ?? 'gemini-flash-lite-latest'),
  groq: groq(Deno.env.get('GROQ_MODEL') ?? 'openai/gpt-oss-120b'),
}

const TIMEOUT_MS = 40_000

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

function json(body: unknown, status = 200): Response {
  return Response.json(body, { status, headers: corsHeaders })
}

// La anon key es pública y también es un JWT válido, así que no basta con que
// Supabase verifique el token: hay que exigir un usuario con sesión iniciada.
async function isLoggedIn(req: Request): Promise<boolean> {
  const token = req.headers.get('Authorization')?.replace(/^Bearer\s+/i, '')
  if (!token) return false
  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_ANON_KEY')!,
    { auth: { persistSession: false, autoRefreshToken: false } },
  )
  const { data, error } = await supabase.auth.getUser(token)
  return !error && data.user !== null
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
  if (req.method !== 'POST') return json({ error: 'Método no permitido' }, 405)
  if (!(await isLoggedIn(req))) return json({ error: 'Inicia sesión para usar la IA' }, 401)

  let body: { task?: unknown; input?: unknown } | null
  try {
    body = await req.json()
  } catch {
    return json({ error: 'JSON inválido' }, 400)
  }

  const name = body?.task
  if (typeof name !== 'string') return json({ error: 'Falta la tarea' }, 400)

  try {
    if (name === 'speech') {
      const input = SpeechInputSchema.safeParse(body?.input)
      if (!input.success) return json({ error: 'Datos inválidos' }, 400)
      try {
        const audio = await synthesize(input.data, AbortSignal.timeout(TIMEOUT_MS))
        // octet-stream: así supabase-js lo entrega como Blob al navegador.
        return new Response(audio, { headers: { ...corsHeaders, 'Content-Type': 'application/octet-stream' } })
      } catch (err) {
        if (err instanceof SpeechQuotaError) return json({ error: 'Cuota de voz agotada' }, 429)
        throw err
      }
    }

    if (name === 'chat') {
      const input = ChatInputSchema.safeParse(body?.input)
      if (!input.success) return json({ error: 'Datos inválidos' }, 400)
      const { text } = await generateText({
        model: models.groq,
        system: chatSystemPrompt(input.data),
        messages: input.data.messages,
        abortSignal: AbortSignal.timeout(TIMEOUT_MS),
      })
      return json({ text })
    }

    if (!Object.hasOwn(tasks, name)) return json({ error: 'Tarea desconocida' }, 400)
    const task = tasks[name as TaskName]
    const input = task.input.safeParse(body?.input)
    if (!input.success) return json({ error: 'Datos inválidos' }, 400)

    // Cada tarea valida su propia entrada; TS no puede correlacionar la unión.
    const prompt = (task.prompt as (i: unknown) => string)(input.data)
    const generate = async (provider: keyof typeof models) => {
      const { object } = await generateObject({
        model: models[provider],
        schema: task.output,
        prompt,
        maxRetries: 1,
        // El modo estricto de Groq no admite campos opcionales en el esquema.
        providerOptions: { groq: { strictJsonSchema: false } },
        abortSignal: AbortSignal.timeout(TIMEOUT_MS),
      })
      return object
    }

    // Los servicios gratuitos se saturan a ratos: si uno falla, responde el otro.
    const object = await generate(task.provider).catch((err) => {
      console.error(`"${name}" falló con ${task.provider}, se usa el otro proveedor:`, err)
      return generate(task.provider === 'gemini' ? 'groq' : 'gemini')
    })
    return json(object)
  } catch (err) {
    console.error(`Falló la tarea "${name}":`, err)
    return json({ error: 'No se pudo generar el contenido' }, 502)
  }
})
