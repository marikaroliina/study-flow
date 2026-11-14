import { Link } from "react-router-dom";
import {useState} from 'react';
import studyBg from '../assets/study-bg.png';

export default function Register() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [error, setError] = useState('');
    

    {/*Handle validation and submission of the registration form*/}

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        if(!email || !password || !confirmPassword) {
            setError('Täytä kaikki kentät');
            return;
        }

        if(!/\S+@\S+\.\S+/.test(email)) {
            setError('Anna kelvollinen sähköpostiosoite');
            return;
        }

        const passwordRegex = /^(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*(),.?":{}|<>]).{8,}$/;

        if(!passwordRegex.test(password)) {
            setError('Salasanan tulee sisältää vähintään 8 merkkiä, yksi iso kirjain, yksi numero ja yksi erikoismerkki');
            return;
        }

        if(password !== confirmPassword) {
            setError('Salasanat eivät täsmää');
            return;
        }

        setError('');

        // Handle registration logic here

        console.log({email, password});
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
                <h2 className="text-3xl font-bold mb-6">Luo Käyttäjätili</h2>

                <p className="text-slate-600 mb-8">
                    Rekisteröidy aloittaaksesi.
                </p>

                {error && (
                    <p className="text-red-600 mb-4">{error}</p>
                )}


                {/* Registration form */}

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
                        placeholder="Vähintään 8 merkkiä, yksi iso kirjain, yksi numero ja yksi erikoismerkki"
                        className="w-full border rounded-lg p-3"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                    />
                </div>

                <div className="mb-6">
                    <label className="block mb-2 font-medium">Vahvista Salasana</label>

                    <input
                        type="password"
                        placeholder="Vahvista salasana"
                        className="w-full border rounded-lg p-3"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                    />
                </div>

                {/* Submit button and login link */}

                <button
                    type="submit"
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white p-3 rounded-lg"
                >
                    Rekisteröidy
                </button>
                
                <p className="text-center mt-6 "> 
                    Onko sinulla jo tili?{" "}

                    <Link to="/login" className="text-blue-600 hover:underline">
                        Kirjaudu sisään
                    </Link>
                </p>
                </form>
            </div>
            </div>
        </div>
    );
}