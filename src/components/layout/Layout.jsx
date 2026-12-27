import React from 'react'
import { Outlet } from 'react-router-dom'
import Header from './Header'
import ContentLayout from './ContentLayout'
import InstallPrompt from '../pwa/InstallPrompt'

const Layout = () => {
    return (
        <>
            <Header />
            <ContentLayout>
                <Outlet />
            </ContentLayout>
            <InstallPrompt />
        </>
    )
}

export default Layout