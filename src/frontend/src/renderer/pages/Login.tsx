import { Button } from "@mui/material"
import { Link } from "react-router-dom"

export function Login(){
    return (
        <div className="p-8 flex flex-col items-center justify-center min-h-screen">
            <h1 className="text-4xl font-bold mb-8">Login</h1>
            <p className="mb-6 text-gray-600">Bem-vindo! Clique para entrar no sistema.</p>
            <Button 
                component={Link} 
                to="/home" 
                variant="contained" 
                size="large"
                className="px-8 py-3"
            >
                Entrar no Sistema
            </Button>
        </div>
    )
}