import { Link } from "react-router-dom";
import {useState} from 'react';
import studyBg from '../assets/study-bg.png';
import { useNavigate } from "react-router-dom";

export default function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        if(!email || !password) {
            setError('Täytä kaikki kentät');
            return;
        }

        setError('');

        // Handle login logic here

        console.log({email, password});

        navigate("/");
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-100 p-4">
            <div className="bg-white rounded-2xl shadow-xl overflow-hidden flex w-full max-w-5xl">

            {/* Left side*/}
            
           <div
                className="w-2/5 flex flex-col justify-center p-10 text-white bg-cover bg-center"
                style={{
                    backgroundImage: `url(${studyBg})`,
                }}
            >
                <h1 className="text-5xl font-bold mb-8">
                    Study Flow
                </h1>

                <p className="text-2xl mb-3">
                    Organize today.
                </p>

                <p className="text-2xl">
                    Achieve tomorrow.
                </p>
            </div>
                
            {/* Right side */}

            <div className="w-full md:w-3/5 p-10">
                <h2 className="text-3xl font-bold mb-6">Tervetuloa takaisin!</h2>

                <p className="text-slate-600 mb-8">
                    Kirjaudu sisään jatkaaksesi.
                </p>

                {error && (
                    <p className="text-red-600 mb-4">{error}</p>
                )}


                <form onSubmit={handleSubmit}>
                    <div className="mb-4">
                        <label className="block mb-2 font-medium">Sähköposti</label>

                    <input
                        type="email"
                        placeholder="esimerkki@oamk.fi"
                        className="w-full border rounded-lg p-3"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                    />
                    </div>

                <div className="mb-6">
                    <label className="block mb-2 font-medium">Salasana</label>

                    <input
                        type="password"
                        placeholder="Vähintään 8 merkkiä"
                        className="w-full border rounded-lg p-3"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                    />
                </div>

                <div className="flex justify-between items-center mb-6 text-sm"
                >
                    <label className="flex items-center gap-2">
                        <input type="checkbox"/>
                        Muista minut
                    </label>

                    <a href="#" className="text-blue-600 hover:underline">
                        Unohtuiko salasana?
                    </a>
                </div>

                <button
                    type="submit"
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white p-3 rounded-lg"
                >
                    Kirjaudu sisään
                </button>
                
                <p className="text-center mt-6 ">
                    Eikö sinulla ole tiliä?{" "}

                   <Link
                    to="/register" className="text-blue-600 hover:underline">
                        Rekisteröidy
                   </Link>
                    
                </p>
                </form>
            </div>
            </div>
        </div>
    );
}