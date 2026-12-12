import {Link} from 'react-router'
import './HomePage.css'

export function HomePage() {
    return (
        <>
            <div>
                <p>
                    <Link to="/cursos">Ver cursos</Link>
                </p>
            </div>

            <div>
                <p>
                    <Link to="/retos">Ver retos</Link>
                </p>
            </div>
        </>
    )
}

