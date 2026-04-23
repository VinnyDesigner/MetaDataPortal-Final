import { useState } from "react";
import { ChevronDown, Filter, X } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";

interface FilterSection {
  title: string;
  key: string;
  options: string[];
}

const filterSections: FilterSection[] = [
  { title: "Type", key: "type", options: ["Feature Class", "Feature Dataset", "Table", "Service"] },
  { title: "Tags", key: "tags", options: ["Transportation", "Utilities", "Environment", "Infrastructure"] },
  { title: "Access Status", key: "access", options: ["Public", "Restricted", "Private"] },
  { title: "Updated Date", key: "date", options: ["Last 7 days", "Last 30 days", "Last Year"] },
];

interface Props {
  selected: Record<string, string[]>;
  onChange: (key: string, value: string, checked: boolean) => void;
  onClear: () => void;
}

const FilterContent = ({ selected, onChange, onClear }: Props) => {
  const [openSections, setOpenSections] = useState<Record<string, boolean>>(
    Object.fromEntries(filterSections.map((s) => [s.key, true]))
  );

  const totalSelected = Object.values(selected).flat().length;

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between px-1 pb-3">
        <h3 className="text-sm font-semibold text-foreground">Filters</h3>
        {totalSelected > 0 && (
          <button onClick={onClear} className="text-xs text-secondary hover:underline">
            Clear all ({totalSelected})
          </button>
        )}
      </div>
      {filterSections.map((section) => (
        <div key={section.key} className="border-t border-border py-3">
          <button
            onClick={() =>
              setOpenSections((s) => ({ ...s, [section.key]: !s[section.key] }))
            }
            className="flex w-full items-center justify-between text-sm font-medium text-foreground"
          >
            {section.title}
            <ChevronDown
              className={`h-4 w-4 text-muted-foreground transition-transform ${
                openSections[section.key] ? "rotate-180" : ""
              }`}
            />
          </button>
          {openSections[section.key] && (
            <div className="mt-3 space-y-2.5">
              {section.options.map((opt) => {
                const checked = selected[section.key]?.includes(opt) ?? false;
                return (
                  <label
                    key={opt}
                    className="flex cursor-pointer items-center gap-2.5 text-sm text-muted-foreground hover:text-foreground"
                  >
                    <Checkbox
                      checked={checked}
                      onCheckedChange={(c) => onChange(section.key, opt, !!c)}
                    />
                    {opt}
                  </label>
                );
              })}
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

const CatalogueFilters = (props: Props) => {
  return (
    <>
      {/* Desktop sidebar */}
      <aside className="sticky top-20 hidden h-fit w-64 shrink-0 rounded-xl border border-border bg-card p-5 lg:block">
        <FilterContent {...props} />
      </aside>

      {/* Mobile drawer */}
      <div className="lg:hidden">
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="outline" size="sm" className="gap-2">
              <Filter className="h-4 w-4" /> Filters
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-80 overflow-y-auto p-5">
            <FilterContent {...props} />
          </SheetContent>
        </Sheet>
      </div>
    </>
  );
};

export default CatalogueFilters;
