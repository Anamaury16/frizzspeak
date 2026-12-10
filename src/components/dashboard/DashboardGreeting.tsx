interface DashboardGreetingProps {
  firstName: string
  context: string
}

export default function DashboardGreeting({ firstName, context }: DashboardGreetingProps) {
  return (
    <div className="px-10 md:px-16 pt-10 pb-4">
      <h1 className="text-4xl md:text-5xl font-extrabold font-heading text-night">
        ¡Hola, {firstName}!
      </h1>
      <p className="text-lg text-night/60 font-medium mt-1">
        ¿Qué te toca hoy?
      </p>
      <p className="text-xs uppercase tracking-widest text-night/35 font-semibold mt-2">
        {context}
      </p>
    </div>
  )
}
