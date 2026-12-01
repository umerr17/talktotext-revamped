import { useState } from "react"
import { NavLink, Outlet, Link, useLocation } from "react-router-dom"
import {
  LayoutDashboard,
  Upload,
  History,
  LogOut,
  Menu,
  Plus,
  UserRound,
  LifeBuoy,
  ArrowUpRight,
} from "lucide-react"
import { Logo } from "@/components/logo"
import { ThemeToggle } from "@/components/theme-toggle"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Skeleton } from "@/components/ui/skeleton"
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { UserProvider, useUser } from "@/context/user-provider"
import { cn } from "@/lib/utils"
import { SUPPORT_EMAIL } from "@/config"

const navigation = [
  { title: "Overview", to: "/dashboard", icon: LayoutDashboard, end: true },
  { title: "New recording", to: "/dashboard/upload", icon: Upload, end: false },
  { title: "History", to: "/dashboard/history", icon: History, end: false },
]

const pageTitles: Record<string, string> = {
  "/dashboard": "Overview",
  "/dashboard/upload": "New recording",
  "/dashboard/history": "History",
}

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const { user, isLoading } = useUser()

  const initials = () => {
    if (!user) return "??"
    const first = user.first_name?.[0] || ""
    const last = user.last_name?.[0] || ""
    return `${first}${last}`.toUpperCase() || user.username[0].toUpperCase()
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center px-5">
        <Logo onClick={onNavigate} />
      </div>

      <div className="px-3">
        <Button asChild className="w-full justify-start gap-2">
          <Link to="/dashboard/upload" onClick={onNavigate}>
            <Plus className="size-4" />
            New recording
          </Link>
        </Button>
      </div>

      <nav className="mt-6 flex-1 px-3" aria-label="Workspace">
        <p className="px-3 pb-2 text-[12px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
          Workspace
        </p>
        <div className="space-y-1">
          {navigation.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={onNavigate}
              className={({ isActive }) =>
                cn(
                  "flex h-10 items-center gap-3 rounded-xl px-3 text-[14px] font-medium transition-colors",
                  isActive
                    ? "bg-accent text-foreground"
                    : "text-muted-foreground hover:bg-accent/60 hover:text-foreground",
                )
              }
            >
              {({ isActive }) => (
                <>
                  <item.icon className={cn("size-4", isActive ? "text-foreground" : "text-muted-foreground")} />
                  {item.title}
                </>
              )}
            </NavLink>
          ))}
        </div>

        <p className="px-3 pb-2 pt-6 text-[12px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
          Account
        </p>
        <div className="space-y-1">
          <NavLink
            to="/profile"
            onClick={onNavigate}
            className="flex h-10 items-center gap-3 rounded-xl px-3 text-[14px] font-medium text-muted-foreground transition-colors hover:bg-accent/60 hover:text-foreground"
          >
            <UserRound className="size-4" />
            Profile
          </NavLink>
          <a
            href={`mailto:${SUPPORT_EMAIL}`}
            className="flex h-10 items-center gap-3 rounded-xl px-3 text-[14px] font-medium text-muted-foreground transition-colors hover:bg-accent/60 hover:text-foreground"
          >
            <LifeBuoy className="size-4" />
            Help & support
          </a>
          <Link
            to="/"
            onClick={onNavigate}
            className="flex h-10 items-center gap-3 rounded-xl px-3 text-[14px] font-medium text-muted-foreground transition-colors hover:bg-accent/60 hover:text-foreground"
          >
            <ArrowUpRight className="size-4" />
            View website
          </Link>
        </div>
      </nav>

      <div className="p-3">
        <Link
          to="/profile"
          onClick={onNavigate}
          className="flex items-center gap-3 rounded-xl border border-transparent p-2.5 transition-colors hover:border-border hover:bg-card"
        >
          {isLoading ? (
            <>
              <Skeleton className="size-9 rounded-full" />
              <div className="flex-1 space-y-1.5">
                <Skeleton className="h-3.5 w-24" />
                <Skeleton className="h-3 w-32" />
              </div>
            </>
          ) : (
            <>
              <Avatar className="size-9">
                <AvatarImage src={user?.avatar_url} alt={user?.username} />
                <AvatarFallback className="bg-accent text-[12px] font-semibold">{initials()}</AvatarFallback>
              </Avatar>
              <div className="grid min-w-0 flex-1 text-[14px] leading-tight">
                <span className="truncate font-semibold">
                  {user?.first_name || "Your"} {user?.last_name || "account"}
                </span>
                <span className="truncate text-[12px] text-muted-foreground">{user?.username}</span>
              </div>
            </>
          )}
        </Link>
      </div>
    </div>
  )
}

function Shell() {
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()

  const handleLogout = () => {
    localStorage.removeItem("token")
    window.location.href = "/login"
  }

  return (
    <div className="min-h-screen bg-muted/60">
      <a
        href="#dashboard-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:text-primary-foreground"
      >
        Skip to content
      </a>

      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[264px] border-r bg-sidebar lg:block">
        <SidebarContent />
      </aside>

      <div className="lg:pl-[264px]">
        <header className="frosted sticky top-0 z-20 flex h-16 items-center justify-between border-b px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            <Sheet open={open} onOpenChange={setOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Open menu">
                  <Menu className="size-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-[280px] p-0">
                <SheetTitle className="sr-only">Workspace navigation</SheetTitle>
                <SidebarContent onNavigate={() => setOpen(false)} />
              </SheetContent>
            </Sheet>
            <div className="hidden items-center gap-2 text-[14px] text-muted-foreground sm:flex">
              <span>Workspace</span>
              <span aria-hidden="true">/</span>
              <span className="font-medium text-foreground">{pageTitles[pathname] ?? "Overview"}</span>
            </div>
            <span className="text-[15px] font-semibold sm:hidden">{pageTitles[pathname] ?? "Workspace"}</span>
          </div>

          <div className="flex items-center gap-1">
            <Button variant="ghost" size="sm" asChild className="hidden sm:inline-flex">
              <Link to="/dashboard/upload">
                <Plus className="size-4" />
                New recording
              </Link>
            </Button>
            <ThemeToggle />
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="ghost" size="icon" onClick={handleLogout} aria-label="Sign out">
                  <LogOut className="size-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Sign out</TooltipContent>
            </Tooltip>
          </div>
        </header>

        <main id="dashboard-content" className="mx-auto w-full max-w-[1200px] px-4 py-7 sm:px-6 sm:py-9 lg:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

export function DashboardLayout() {
  return (
    <UserProvider>
      <Shell />
    </UserProvider>
  )
}
