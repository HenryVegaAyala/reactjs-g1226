import type {ComponentProps} from 'react'
import './Button.css'

type ButtonProps = ComponentProps<'button'> & {
    variant?: "primary" | "secondary" | "danger"
}

export function Button({variant = "primary", className = "", children, ...rest}: ButtonProps) {
    return (
        <button className={`btn btn-${variant} ${className}`} {...rest}>
            {children}
        </button>
    )
}