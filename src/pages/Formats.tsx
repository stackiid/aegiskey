import { hrefFor } from "../app/links";
import { formats } from "../features/formats";
import { FormatCards } from "./Home";
export function Formats() {
  return (
    <div className="shell page">
      <p className="overline">PASSWORD TOOLKIT</p>
      <h1>Generators</h1>
      <p className="page-intro">
        Choose a generator, set your rules and make a new result on your device.
      </p>
      <FormatCards />
      <section className="read-section">
        <h2>Compare the generators</h2>
        <table>
          <thead>
            <tr>
              <th scope="col">Format</th>
              <th scope="col">Useful for</th>
              <th scope="col">Length unit</th>
            </tr>
          </thead>
          <tbody>
            {formats.map((f) => (
              <tr key={f.id}>
                <th scope="row">
                  <a href={hrefFor(`/generator/${f.id}`)}>{f.name}</a>
                </th>
                <td>{f.title}</td>
                <td>{f.unit}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
