// @ts-nocheck
'use client'

import { useState, useEffect } from "react"
import Link from "next/link"
import { useMediaQuery } from "@/hooks/useMediaQuery"
import { usePathname } from 'next/navigation'
import { Button } from "@/components/ui/button"
import { Menu, Leaf, Search, Bell } from "lucide-react"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Badge } from "@/components/ui/badge"
// import useMediaQuery from "@/hooks/useMediaQuery"
import { saGetUserByEmail, saGetUnreadNotifications, saMarkNotificationAsRead, saGetUserBalance } from "@/app/actions"
import { UserButton, SignedIn, SignedOut, SignInButton } from "@clerk/nextjs"

interface HeaderProps {
  onMenuClick: () => void;
  totalEarnings: number;
}

type AppNotification = {
  id: number;
  type: string;
  message: string;
};

export default function Header({ onMenuClick, totalEarnings }: HeaderProps) {
  const [userInfo, setUserInfo] = useState<any>(null);
  const pathname = usePathname()
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const isMobile = useMediaQuery("(max-width: 768px)")
  const [balance, setBalance] = useState(0)

  useEffect(() => {
    const fetchNotifications = async () => {
      if (userInfo && userInfo.email) {
        const user = await saGetUserByEmail(userInfo.email);
        if (user) {
          const unreadNotifications = await saGetUnreadNotifications(user.id);
          setNotifications(unreadNotifications);
        }
      }
    };
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, [userInfo]);

  useEffect(() => {
    const fetchUserBalance = async () => {
      if (userInfo && userInfo.email) {
        const user = await saGetUserByEmail(userInfo.email);
        if (user) {
          const userBalance = await saGetUserBalance(user.id);
          setBalance(userBalance);
        }
      }
    };
    fetchUserBalance();

    const handleBalanceUpdate = (event: CustomEvent) => setBalance(event.detail);
    window.addEventListener('balanceUpdated', handleBalanceUpdate as EventListener);
    return () => window.removeEventListener('balanceUpdated', handleBalanceUpdate as EventListener);
  }, [userInfo]);

  const handleNotificationClick = async (notificationId: number) => {
  await saMarkNotificationAsRead(notificationId);
    setNotifications(prev => prev.filter(n => n.id !== notificationId));
  };

  return (
    <header className="bg-stone-100 border-b border-gray-200 sticky top-0 z-50">
      <div className="flex items-center justify-between px-4 py-2">
        <div className="flex items-center">
          <Button variant="ghost" size="icon" className="mr-2 md:mr-4" onClick={onMenuClick}>
            <Menu className="h-6 w-6" />
          </Button>
          <Link href="/" className="flex items-center">
            <Leaf className="h-6 w-6 md:h-8 md:w-8 text-orange-500 mr-1 md:mr-2" />
            <div className="flex flex-col">
              <span className="font-bold text-base md:text-lg text-gray-800">WasteIQ</span>
              <span className="text-[8px] md:text-[10px] text-gray-500 -mt-1"></span>
            </div>
          </Link>
        </div>

        {!isMobile && (
          <div className="flex-1 max-w-xl mx-4">
            <div className="relative">
              <input
                type="text"
                placeholder="Search..."
                className="w-full px-4 py-2 border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-orange-600"
              />
              <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            </div>
          </div>
        )}

        <div className="flex items-center">
          {isMobile && (
            <Button variant="ghost" size="icon" className="mr-2">
              <Search className="h-5 w-5" />
            </Button>
          )}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="mr-2 relative">
                <Bell className="h-5 w-5" />
                {notifications.length > 0 && (
                  <Badge className="absolute -top-1 -right-1 px-1 min-w-[1.2rem] h-5">
                    {notifications.length}
                  </Badge>
                )}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-64">
              {notifications.length > 0 ? (
                notifications.map((n) => (
                  <DropdownMenuItem key={n.id} onClick={() => handleNotificationClick(n.id)}>
                    <div className="flex flex-col">
                      <span className="font-medium">{n.type}</span>
                      <span className="text-sm text-gray-500">{n.message}</span>
                    </div>
                  </DropdownMenuItem>
                ))
              ) : (
                <DropdownMenuItem disabled>No new notifications</DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
          <SignedOut>
            <SignInButton mode="modal">
              <Button className="bg-orange-600 hover:bg-red-700 text-white text-sm md:text-base">
                Sign In
              </Button>
            </SignInButton>
          </SignedOut>
          <SignedIn>
            <UserButton afterSignOutUrl="/" />
          </SignedIn>
        </div>
      </div>
    </header>
  );
}
