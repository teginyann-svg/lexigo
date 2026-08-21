import type { CourseLessonTable } from "./courseLessonTable";
import { renderTextesEmphasis } from "./textes/renderTextesEmphasis";

type Props = {
  table: CourseLessonTable;
};

/** Tableau de cours (HTML natif) — visible sans dépendre du Table Ant Design. */
export function CourseLessonTableView(props: Props) {
  const { table } = props;
  return (
    <div className="lexigo-course-lesson-table-wrap">
      <table className="lexigo-course-lesson-table">
        <thead>
          <tr>
            {table.headers.map((header) => (
              <th key={header}>{renderTextesEmphasis(header)}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {table.rows.map((row, rowIndex) => (
            <tr key={rowIndex}>
              {row.map((cell, colIndex) => (
                <td key={`${rowIndex}-${colIndex}`}>{renderTextesEmphasis(cell)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
