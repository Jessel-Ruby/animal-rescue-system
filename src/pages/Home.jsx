import { Link } from 'react-router-dom'

export default function Home() {
  return (
    <div className="max-w-3xl mx-auto p-6 text-center">
      <h1 className="text-3xl font-bold text-emerald-800 mt-8">
        Centralised Animal Rescue and Foster Home Management System
      </h1>
      <p className="mt-4 text-gray-600">
        Report an injured or abandoned animal in Mangaluru, track your
        request, or give a rescued animal a home.
      </p>

      <div className="mt-8 flex flex-wrap justify-center gap-4">
        <Link to="/report" className="bg-red-600 text-white px-5 py-3 rounded">
          Report an animal
        </Link>
        <Link to="/adopt" className="bg-emerald-700 text-white px-5 py-3 rounded">
          Adopt
        </Link>
        <Link to="/staff/login" className="border border-emerald-700 text-emerald-700 px-5 py-3 rounded">
          Staff login
        </Link>
      </div>
    </div>
  )
}