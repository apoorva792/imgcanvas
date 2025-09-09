import React from 'react'

const Contact: React.FC = () => {
  return (
    <div className="min-h-screen bg-white text-gray-800">
      <div className="max-w-4xl mx-auto px-4 py-12">
        <h1 className="text-4xl font-bold tracking-tight mb-2">Contact Us</h1>
        <p className="text-lg text-gray-600 mb-8">We’re here to help Amazon sellers succeed. Reach out anytime.</p>

        <div className="grid gap-6 md:grid-cols-2">
          <div className="rounded-xl border bg-gray-50 p-6">
            <h2 className="text-2xl font-semibold mb-3">Email Us</h2>
            <div className="space-y-2">
              <a href="mailto:apoorva@alaiy.com" className="text-indigo-600 hover:underline">apoorva@alaiy.com</a>
              <div>
                <a href="mailto:pradyun@alaiy.com" className="text-indigo-600 hover:underline">pradyun@alaiy.com</a>
              </div>
            </div>
          </div>

          <div className="rounded-xl border bg-gray-50 p-6">
            <h2 className="text-2xl font-semibold mb-3">Call Us</h2>
            <a href="tel:+916366696707" className="text-indigo-600 hover:underline">+91 63666 96707</a>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Contact


