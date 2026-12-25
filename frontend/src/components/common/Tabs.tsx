import { useState, type ReactNode } from 'react';
import { classNames } from '@/utils';

export interface TabItem {
  id: string;
  label: string;
  content: ReactNode;
}

export interface TabsProps {
  items: TabItem[];
  defaultTabId?: string;
  ariaLabel?: string;
}

export function Tabs({ items, defaultTabId, ariaLabel = 'Workspace sections' }: TabsProps) {
  const [activeId, setActiveId] = useState<string>(defaultTabId ?? items[0]?.id ?? '');
  const activeTab = items.find((item) => item.id === activeId) ?? items[0];

  if (!activeTab) {
    return null;
  }

  return (
    <div className="sc-tabs">
      <div className="sc-tabs__list" role="tablist" aria-label={ariaLabel}>
        {items.map((item) => {
          const isActive = item.id === activeTab.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              id={`tab-${item.id}`}
              aria-selected={isActive}
              aria-controls={`panel-${item.id}`}
              className={classNames('sc-tabs__tab', isActive && 'sc-tabs__tab--active')}
              onClick={() => setActiveId(item.id)}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      <div
        role="tabpanel"
        id={`panel-${activeTab.id}`}
        aria-labelledby={`tab-${activeTab.id}`}
        className="sc-tabs__panel"
      >
        {activeTab.content}
      </div>
    </div>
  );
}
