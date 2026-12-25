import { Badge } from './Badge';

export interface PlaceholderSectionProps {
  title: string;
  description: string;
  phase: string;
  folderPath?: string;
  plannedItems?: string[];
}

export function PlaceholderSection({
  title,
  description,
  phase,
  folderPath,
  plannedItems,
}: PlaceholderSectionProps) {
  return (
    <div className="sc-placeholder-box">
      <div className="sc-row-between">
        <h3 className="sc-placeholder-box__title">{title}</h3>
        <Badge variant="neutral">{phase}</Badge>
      </div>
      <p className="sc-placeholder-box__description">{description}</p>
      {plannedItems && plannedItems.length > 0 && (
        <ul className="sc-placeholder-box__list">
          {plannedItems.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      )}
      {folderPath && (
        <p className="sc-field__hint">
          Target module folder: <code>{folderPath}</code>
        </p>
      )}
    </div>
  );
}
