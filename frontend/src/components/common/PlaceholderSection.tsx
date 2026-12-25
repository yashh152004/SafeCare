export interface PlaceholderSectionProps {
  title: string;
  description: string;
  /** @deprecated Internal metadata only — not displayed to end users */
  phase?: string;
  /** @deprecated Internal metadata only — not displayed to end users */
  folderPath?: string;
  plannedItems?: string[];
}

export function PlaceholderSection({
  title,
  description,
  plannedItems,
}: PlaceholderSectionProps) {
  return (
    <div className="sc-placeholder-box">
      <h3 className="sc-placeholder-box__title">{title}</h3>
      <p className="sc-placeholder-box__description">{description}</p>
      {plannedItems && plannedItems.length > 0 && (
        <ul className="sc-placeholder-box__list">
          {plannedItems.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
