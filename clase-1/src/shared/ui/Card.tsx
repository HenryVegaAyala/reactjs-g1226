import type {ReactNode} from "react"

type CardProps = {
    titulo: string
    children: ReactNode
}

export function Card({titulo, children}: CardProps) {
    return (
        <section className="card">
            <h2>{titulo}</h2>
            {children}
        </section>
    )
}