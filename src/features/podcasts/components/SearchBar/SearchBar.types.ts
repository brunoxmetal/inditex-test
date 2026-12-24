export interface SearchBarProps {
  readonly value: string;
  readonly onChange: (value: string) => void;
  readonly resultCount: number;
}
