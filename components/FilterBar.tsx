export type Filters = {
  q: string;
  area: string;
  genre: string;
  sort: "playedAt" | "satisfaction" | "difficulty" | "hints";
};

type Props = {
  filters: Filters;
  options: {
    areas: string[];
    genres: string[];
  };
  isAdmin: boolean;
  onChange: (filters: Filters) => void;
};

export default function FilterBar({ filters, options, isAdmin, onChange }: Props) {
  const patch = (value: Partial<Filters>) => onChange({ ...filters, ...value });

  return (
    <section className="filterbar">
      <input
        value={filters.q}
        onChange={(event) => patch({ q: event.target.value })}
        placeholder="테마, 브랜드, 지점, 지역, 장르, 태그 검색"
      />
      <SelectAll value={filters.area} values={options.areas} label="전체 지역" onChange={(area) => patch({ area })} />
      <SelectAll value={filters.genre} values={options.genres} label="전체 장르" onChange={(genre) => patch({ genre })} />
      <select value={filters.sort} onChange={(event) => patch({ sort: event.target.value as Filters["sort"] })}>
        <option value="playedAt">최근 플레이순</option>
        <option value="satisfaction">만족도순</option>
        {isAdmin ? <option value="difficulty">난이도순</option> : null}
        <option value="hints">힌트순</option>
      </select>
    </section>
  );
}

function SelectAll({
  value,
  values,
  label,
  onChange
}: {
  value: string;
  values: string[];
  label: string;
  onChange: (value: string) => void;
}) {
  return (
    <select value={value} onChange={(event) => onChange(event.target.value)}>
      <option value="ALL">{label}</option>
      {values.map((item) => (
        <option key={item} value={item}>
          {item}
        </option>
      ))}
    </select>
  );
}
