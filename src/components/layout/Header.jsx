import { House, Moon, Power, UserCog } from 'lucide-react'
import React from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import logo from '../../assets/prophet.png'
import { useAuth } from '../../providers/auth-provider'

const Header = () => {
  const { admin, logout } = useAuth()
  const { pathname } = useLocation()
  const isAdminLogin = pathname === '/admin-login'
  return (
    <header className='px-6 py-4 bg-white shadow fixed top-0 left-0 w-full'>
      {/* <header className='flex items-center justify-between w-full px-6 py-4 bg-white shadow fixed top-0'> */}
      <div className='flex items-center justify-between '>
        <div className="flex items-center gap-3">
          <div className="rounded-full text-white">
            <img src={logo} alt="" srcSet="" className='h-8 w-8' />
          </div>
          <div>
            <h1 className="text-lg font-semibold">Ask Majlis</h1>
            <p className="text-xs text-gray-500">Submit questions anonymously</p>
          </div>
        </div>
        <div className='flex items-ceter gap-4'>
          {
            admin ?
              <button>
                <span onClick={() => logout()} className='text-sm font-medium  flex items-center gap-1 text-red-500'><Power color="#FB2C36" />Log out</span>
              </button>
              :
              isAdminLogin ?
                <NavLink to="/">
                  <span className='text-sm font-medium flex items-center gap-1 text-[#0f766e]'>
                    <House />Home
                  </span>
                </NavLink>
                :
                <NavLink to={'/admin-login'}>
                  <span className='text-sm font-medium flex items-center gap-1 text-[#0f766e]'><UserCog />Admin</span>
                </NavLink>
          }
        </div>
      </div>
    </header>
  )
}

export default Header