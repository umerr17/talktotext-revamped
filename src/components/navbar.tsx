import { Link, useLocation } from "react-router-dom"
import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { ThemeToggle } from "@/components/theme-toggle"
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { ArrowRight, Menu } from "lucide-react"
import { cn } from "@/lib/utils"
import { Logo } from "@/components/logo"

const navigation = [
  { name: "How it works", href: "/#how-it-works" },
  { name: "Features", href: "/#features" },
  { name: "Pricing", href: "/#pricing" },
  { name: "Stories", href: "/#stories" },
]

export function Navbar() {
  const { pathname } = useLocation()
  const [isOpen, setIsOpen] = useState(false)
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    setIsLoggedIn(!!localStorage.getItem("token"))
  }, [pathname])

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  return (
    <header
      className={cn(
        "frosted sticky top-0 z-50 w-full border-b transition-colors duration-300",
        scrolled ? "border-border" : "border-transparent",
      )}
    >
      <nav className="container-page flex h-14 items-center justify-between">
        <Logo />

        <div className="hidden items-center gap-8 md:flex">
          {navigation.map((item) => (
            <Link
              key={item.name}
              to={item.href}
              className="text-[14px] text-foreground/70 transition-colors hover:text-foreground"
            >
              {item.name}
            </Link>
          ))}
        </div>

        <div className="hidden items-center gap-1.5 md:flex">
          <ThemeToggle />
          {isLoggedIn ? (
            <Button size="sm" asChild>
              <Link to="/dashboard">
                Dashboard
                <ArrowRight />
              </Link>
            </Button>
          ) : (
            <>
              <Link
                to="/login"
                className="px-3 text-[14px] text-foreground/70 transition-colors hover:text-foreground"
              >
                Sign in
              </Link>
              <Button size="sm" asChild>
                <Link to="/signup">Get started</Link>
              </Button>
            </>
          )}
        </div>

        <div className="flex items-center gap-1 md:hidden">
          <ThemeToggle />
          <Sheet open={isOpen} onOpenChange={setIsOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" aria-label="Open menu">
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[320px] p-0 sm:w-[360px]">
              <SheetTitle className="sr-only">Navigation</SheetTitle>
              <div className="flex h-full flex-col p-6">
                <Logo onClick={() => setIsOpen(false)} />
                <div className="mt-10 flex flex-col">
                  {navigation.map((item) => (
                    <Link
                      key={item.name}
                      to={item.href}
                      onClick={() => setIsOpen(false)}
                      className="border-b py-4 text-xl font-semibold tracking-tight"
                    >
                      {item.name}
                    </Link>
                  ))}
                </div>
                <div className="mt-auto flex flex-col gap-2 pt-8">
                  {isLoggedIn ? (
                    <Button asChild size="lg">
                      <Link to="/dashboard" onClick={() => setIsOpen(false)}>
                        Go to dashboard
                      </Link>
                    </Button>
                  ) : (
                    <>
                      <Button asChild size="lg">
                        <Link to="/signup" onClick={() => setIsOpen(false)}>
                          Get started
                        </Link>
                      </Button>
                      <Button variant="outline" asChild size="lg">
                        <Link to="/login" onClick={() => setIsOpen(false)}>
                          Sign in
                        </Link>
                      </Button>
                    </>
                  )}
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </nav>
    </header>
  )
}
