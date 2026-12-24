'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCallback, useEffect, useRef, type PointerEvent } from 'react';
import type { Content } from '@content/types';
import { Mark } from './Mark';
import { MotionToggle } from './MotionToggle';

interface HeaderProps {
  name: string;
  common: Content['common'];
  contactHref: string;
}

const isActive = (pathname: string, href: string) => pathname === href || (href !== '/' && pathname.startsWith(href));

export function Header({ name, common, contactHref }: HeaderProps) {
  const pathname = usePathname();
  const list = useRef<HTMLUListElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLButtonElement>(null);

  /** Menüdeki lamba: açık sayfanın ya da üzerine gelinen bağlantının arkasında yanar. */
  const light = useCallback((target: HTMLElement | null) => {
    const ul = list.current;
    if (!ul) return;
    if (!target) {
      ul.dataset.lit = 'off';
      return;
    }
    ul.style.setProperty('--lamp-x', `${target.offsetLeft}px`);
    ul.style.setProperty('--lamp-w', `${target.offsetWidth}px`);
    ul.dataset.lit = 'on';
    for (const a of ul.querySelectorAll('a')) a.toggleAttribute('data-lit', a === target);
  }, []);

  const rest = useCallback(() => {
    const active = list.current?.querySelector<HTMLElement>('a[aria-current]') ?? null;
    light(active);
    if (!active) list.current?.querySelectorAll('a').forEach((a) => a.removeAttribute('data-lit'));
  }, [light]);

  useEffect(() => {
    rest();
    dialog.current?.close();
  }, [pathname, rest]);

  useEffect(() => {
    const ul = list.current;
    if (!ul) return;
    const observer = new ResizeObserver(rest);
    observer.observe(ul);
    return () => observer.disconnect();
  }, [rest]);

  const onPointerOver = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    const link = e.target instanceof Element ? e.target.closest('a') : null;
    if (link) light(link);
  };

  const open = () => {
    dialog.current?.showModal();
    opener.current?.setAttribute('aria-expanded', 'true');
  };
  const close = () => dialog.current?.close();

  return (
    <header className="header">
      <Link href="/" className="brand" aria-label={`${name}, ana sayfa`}>
        <Mark className="brand-mark" />
        <span className="brand-name">{name}</span>
      </Link>

      <nav className="nav" aria-label={common.navLabel}>
        <ul ref={list} data-lit="off" onPointerOver={onPointerOver} onPointerLeave={rest}>
          {common.nav.map((item) => (
            <li key={item.href}>
              <Link href={item.href} aria-current={isActive(pathname, item.href) ? 'page' : undefined}>
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <div className="header-end">
        <Link href={contactHref} className="btn btn-lit btn-small" aria-current={isActive(pathname, contactHref) ? 'page' : undefined}>
          {common.contactCta}
        </Link>
        <button ref={opener} type="button" className="menu-open" aria-haspopup="dialog" aria-expanded="false" aria-controls="menu" onClick={open}>
          <span aria-hidden="true" className="menu-lines" />
          <span>{common.menuOpen}</span>
        </button>
      </div>

      <dialog
        ref={dialog}
        id="menu"
        className="menu"
        aria-label={common.menuTitle}
        onClose={() => opener.current?.setAttribute('aria-expanded', 'false')}
      >
        <div className="menu-in">
          <div className="menu-top">
            <span className="brand">
              <Mark className="brand-mark" />
              <span className="brand-name">{name}</span>
            </span>
            <button type="button" className="menu-close" onClick={close} autoFocus>
              {common.menuClose}
            </button>
          </div>
          <ul className="menu-list">
            {common.nav.map((item) => (
              <li key={item.href}>
                <Link href={item.href} onClick={close} aria-current={isActive(pathname, item.href) ? 'page' : undefined}>
                  {item.label}
                </Link>
              </li>
            ))}
            <li>
              <Link href={contactHref} onClick={close} aria-current={isActive(pathname, contactHref) ? 'page' : undefined}>
                {common.contactCta}
              </Link>
            </li>
          </ul>
          <div className="menu-end">
            <p>{common.menuNote}</p>
            <MotionToggle on={common.motionOn} off={common.motionOff} />
          </div>
        </div>
      </dialog>
    </header>
  );
}
