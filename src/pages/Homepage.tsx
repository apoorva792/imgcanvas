import React from 'react'
import FAQ from '../components/FAQ'
import Navbar from '../components/Navbar'
import Metrix from '../components/Metrix'
import Features from '../components/Features'
import HeroSection from '../components/HeroSection'
import HIWVideo from '../components/HIWVideo'
import BuiltForSellers from '../components/BuiltForSellers'
import { Header } from '@/components/Header'
import Footer from '@/components/Footer'

const Homepage = () => {
    return (
        <div>
            {/* <Header/> */}
            {/* <NavbarSection/> */}
            <Navbar/>
            <HeroSection />
            <BuiltForSellers />
            <Metrix />
            <Features />
            <FAQ />
            <Footer/>
            {/* <HIWVideo /> */}
        </div>
    )
}

export default Homepage