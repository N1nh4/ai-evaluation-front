"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ChevronsUpDown, LogOut, UserRound } from "lucide-react";
import { useAuth } from "@/components/auth-provider";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { initials } from "@/lib/format";
import { NAV_ITEMS } from "@/lib/nav";
import { cn } from "@/lib/utils";

export function AppSidebar({ collapsed }: { collapsed: boolean }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isAdmin, logout } = useAuth();

  function handleLogout() {
    logout();
    router.replace("/login");
  }

  return (
    <aside className="relative z-10 flex min-h-0 flex-col overflow-hidden border-r border-sidebar-border bg-sidebar px-3 py-3">
      <nav aria-label="Menu principal" className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto">
        <TooltipProvider delay={250} closeDelay={0} timeout={0}>
          <ul className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const active =
                pathname === item.href || pathname.startsWith(`${item.href}/`);
              const Icon = item.icon;
              return (
                <li key={item.href}>
                  <Tooltip>
                    <TooltipTrigger
                      render={
                        <Link
                          href={item.href}
                          aria-label={collapsed ? item.label : undefined}
                          aria-current={active ? "page" : undefined}
                        />
                      }
                      className={cn(
                        "flex min-h-10 w-full cursor-pointer items-center rounded-lg px-3 text-sm font-medium transition-colors",
                        active
                          ? "bg-primary text-primary-foreground shadow-sm"
                          : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                      )}
                    >
                      <span className="grid size-5 shrink-0 place-items-center">
                        <Icon className="size-5" />
                      </span>
                      <span className={cn("ml-3 min-w-0 truncate", collapsed && "hidden")}>
                        {item.label}
                      </span>
                    </TooltipTrigger>
                    {collapsed ? (
                      <TooltipContent side="right" sideOffset={10}>
                        {item.label}
                      </TooltipContent>
                    ) : null}
                  </Tooltip>
                </li>
              );
            })}
          </ul>
        </TooltipProvider>
      </nav>

      <div className="mt-3 shrink-0 border-t border-sidebar-border pt-3">
        <DropdownMenu>
          <DropdownMenuTrigger
            render={<button type="button" />}
            className="flex w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-left transition-colors hover:bg-sidebar-accent"
          >
            <Avatar className="size-8 shrink-0">
              <AvatarFallback className="bg-brand-600 text-xs font-semibold text-white">
                {initials(user?.name)}
              </AvatarFallback>
            </Avatar>
            <span className={cn("min-w-0 flex-1 leading-tight", collapsed && "hidden")}>
              <span className="block truncate text-sm font-medium text-sidebar-foreground">
                {user?.name}
              </span>
              <span className="block truncate text-xs text-muted-foreground">
                {isAdmin ? "Administrador" : "Usuário"}
              </span>
            </span>
            <ChevronsUpDown
              className={cn("size-4 shrink-0 text-muted-foreground", collapsed && "hidden")}
            />
          </DropdownMenuTrigger>
          <DropdownMenuContent side="right" align="end" sideOffset={8} className="min-w-56">
            <DropdownMenuLabel>
              <p className="truncate text-sm font-medium text-foreground">
                {user?.name}
              </p>
              <p className="truncate text-xs font-normal">{user?.email}</p>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem render={<Link href="/perfil" />}>
              <UserRound />
              Meu perfil
            </DropdownMenuItem>
            <DropdownMenuItem
              className="data-[variant=destructive]:text-destructive"
              onClick={handleLogout}
            >
              <LogOut />
              Sair
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </aside>
  );
}
