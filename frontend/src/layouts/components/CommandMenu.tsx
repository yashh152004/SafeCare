import { useEffect, useState, type KeyboardEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { NavIcon } from '@/components/common';
import type { NavigationItem } from '@/types';
import { classNames } from '@/utils';

const SHORTCUT = /Mac|iPhone|iPad/.test(navigator.userAgent) ? '⌘ K' : 'Ctrl K';

/** Press Ctrl+K (or the button) and type to jump to any page in your menu. */
export function CommandMenu({ items }: { items: NavigationItem[] }) {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const found = items.filter((i) => i.label.toLowerCase().includes(query.trim().toLowerCase()));

  const show = (next: boolean) => {
    setOpen(next);
    setQuery('');
    setActive(0);
  };

  useEffect(() => {
    const onKey = (event: globalThis.KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        show(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const go = (item: NavigationItem) => {
    show(false);
    navigate(item.path, { viewTransition: true });
  };

  const onInputKey = (event: KeyboardEvent) => {
    if (event.key === 'Escape') show(false);
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      const step = event.key === 'ArrowDown' ? 1 : -1;
      setActive((i) => (i + step + found.length) % Math.max(found.length, 1));
    }
    if (event.key === 'Enter' && found[active]) go(found[active]);
  };

  return (
    <>
      <button type="button" className="sc-command-trigger" onClick={() => show(true)}>
        <span>Go to page</span>
        <kbd>{SHORTCUT}</kbd>
      </button>

      {open && (
        <div className="sc-modal-backdrop sc-command-backdrop" onClick={() => show(false)}>
          <div
            className="sc-modal sc-command"
            role="dialog"
            aria-modal="true"
            aria-label="Go to page"
            onClick={(e) => e.stopPropagation()}
          >
            <label className="sc-command__label" htmlFor="command-input">
              Go to page
            </label>
            <input
              id="command-input"
              className="sc-input"
              autoFocus
              autoComplete="off"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setActive(0);
              }}
              onKeyDown={onInputKey}
            />
            <ul className="sc-command__list">
              {found.map((item, index) => (
                <li key={item.id}>
                  <button
                    type="button"
                    className={classNames(
                      'sc-command__item',
                      index === active && 'sc-command__item--active'
                    )}
                    aria-current={index === active || undefined}
                    onMouseEnter={() => setActive(index)}
                    onClick={() => go(item)}
                  >
                    <NavIcon name={item.icon} size={16} />
                    {item.label}
                  </button>
                </li>
              ))}
              {found.length === 0 && <li className="sc-field__hint">No page matches. Try fewer letters.</li>}
            </ul>
            <p className="sc-field__hint">↑ ↓ to move · Enter to open · Esc to close</p>
          </div>
        </div>
      )}
    </>
  );
}
