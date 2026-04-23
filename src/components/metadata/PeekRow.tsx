const PeekRow = ({ items }: { items: { label: string; value: string }[] }) => (
  <div className="flex flex-wrap gap-x-6 gap-y-1">
    {items
      .filter((i) => i.value)
      .map((item) => (
        <div key={item.label} className="flex items-center gap-2 text-xs">
          <span className="text-muted-foreground">{item.label}:</span>
          <span className="font-semibold text-foreground">{item.value}</span>
        </div>
      ))}
  </div>
);

export default PeekRow;
