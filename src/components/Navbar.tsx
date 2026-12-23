import { Menu } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { buildWhatsAppUrl, siteConfig } from '@/config/site';
import { cn } from '@/lib/utils';

type Tone = 'dark' | 'light';

/** Línea vertical (px) donde se lee el fondo que queda detrás de la píldora. */
const NAV_CENTER_Y = 44;

export default function Navbar() {
  // Ambas páginas abren sobre un fondo oscuro.
  const [tone, setTone] = useState<Tone>('dark');
  const [open, setOpen] = useState(false);
  const onDark = tone === 'dark';

  useEffect(() => {
    const darkAreas = document.querySelectorAll('[data-nav-dark]');
    const updateTone = () => {
      const isOverDark = [...darkAreas].some(area => {
        const { top, bottom } = area.getBoundingClientRect();
        return top <= NAV_CENTER_Y && bottom >= NAV_CENTER_Y;
      });
      setTone(isOverDark ? 'dark' : 'light');
    };
    updateTone();
    window.addEventListener('scroll', updateTone, { passive: true });
    window.addEventListener('resize', updateTone);
    return () => {
      window.removeEventListener('scroll', updateTone);
      window.removeEventListener('resize', updateTone);
    };
  }, []);

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-50 px-3 md:px-4">
      <nav
        data-tone={tone}
        className={cn(
          'liquid-glass pointer-events-auto mx-auto mt-3 flex h-12 w-full max-w-[1000px] items-center justify-between rounded-2xl pr-1.5 pl-3 transition-colors duration-300 md:mt-5',
          onDark ? 'text-white' : 'text-foreground',
        )}
      >
        <a href="/#inicio" className="flex items-center gap-2">
          <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-white/90 ring-1 ring-white/40">
            <img
              src="/logo.png"
              alt=""
              width={22}
              height={22}
              loading="eager"
            />
          </span>
          <span className="font-semibold text-sm tracking-tight">
            Eólicos Gallego
          </span>
        </a>

        <ul className="hidden items-center lg:flex">
          {siteConfig.navigation.map(item => (
            <li key={item.href}>
              <a
                href={item.href}
                className={cn(
                  'rounded-xl px-3 py-1.5 font-medium text-[13px] transition-colors duration-200',
                  onDark
                    ? 'text-white/85 hover:bg-white/15 hover:text-white'
                    : 'text-foreground/80 hover:bg-black/5 hover:text-foreground',
                )}
              >
                {item.title}
              </a>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-1.5">
          <Button
            asChild
            size="sm"
            className={cn(
              'hidden rounded-xl font-semibold text-[13px] shadow-none transition-colors duration-300 md:inline-flex',
              onDark
                ? 'bg-white text-foreground hover:bg-white/85'
                : 'bg-foreground text-white hover:bg-foreground/85',
            )}
          >
            <a
              href={buildWhatsAppUrl('Extractor Eólico')}
              target="_blank"
              rel="noreferrer"
            >
              Cotizar ahora
            </a>
          </Button>

          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                aria-label="Abrir menú"
                className={cn(
                  'size-9 rounded-xl lg:hidden',
                  onDark
                    ? 'hover:bg-white/15 hover:text-white'
                    : 'hover:bg-black/5',
                )}
              >
                <Menu className="size-4.5" />
              </Button>
            </SheetTrigger>
            <SheetContent
              side="right"
              className="w-80 border-l-0 bg-white/80 backdrop-blur-2xl backdrop-saturate-150"
              style={{
                borderLeft: '0.5px solid rgba(255,255,255,0.5)',
              }}
            >
              <SheetHeader>
                <SheetTitle className="flex items-center gap-2.5">
                  <span className="grid size-8 place-items-center rounded-xl bg-white/60 ring-1 ring-black/5">
                    <img src="/logo.png" alt="" width={22} height={22} />
                  </span>
                  Eólicos Gallego
                </SheetTitle>
              </SheetHeader>
              <nav className="flex flex-col gap-0.5 px-4">
                {siteConfig.navigation.map(item => (
                  <a
                    key={item.href}
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className="rounded-xl px-3 py-2.5 font-medium text-[15px] text-foreground/80 transition-colors hover:bg-white/50 hover:text-foreground"
                  >
                    {item.title}
                  </a>
                ))}
                <Button
                  asChild
                  className="mt-4 rounded-xl bg-brand font-semibold text-white hover:bg-brand-deep"
                >
                  <a
                    href={buildWhatsAppUrl('Extractor Eólico')}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Cotizar por WhatsApp
                  </a>
                </Button>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </nav>
    </header>
  );
}
