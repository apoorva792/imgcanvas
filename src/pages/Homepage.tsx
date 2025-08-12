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
import { BeforeAfterVideo } from '@/components/BeforeAndAfter'
// import StickySteps from '@/components/StepsOfScraper'
import ScrollStickySteps from '@/components/StepsOfScraper'
import ScrollStackedSteps from '@/components/StepsOfScraper'
import ScraperAtHomePage from '@/components/ScraperAtHomepage'
// import StickySteps from '@/components/StepsOfScraper'

const Homepage = () => {
    return (
        <div>
            {/* <Header/> */}
            {/* <NavbarSection/> */}
            <Navbar/>
            <HeroSection />
            <BeforeAfterVideo
          beforeVideo="/src/components/Assests/BeforeandAfterVideos/Screen Recording 2025-08-06 115021.mp4"
          afterVideo="/src/components/Assests/BeforeandAfterVideos/Screen Recording 2025-08-06 115021.mp4"
          title="Amazing Transformation Results"
          className="m-2"
        />
            <ScrollStackedSteps />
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