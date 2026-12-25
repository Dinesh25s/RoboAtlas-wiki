import Link from "next/link";
import { PageIntro } from "@/components/page-intro";
import { architectures } from "@/lib/catalog";

export const metadata = { title: "Architectures" };

export default function ArchitecturesPage() {
  return (
    <div className="shell py-8">
      <PageIntro kicker="Reference designs" title="Architectures">
        Six stack blueprints with ROS release, frame chain, and compute profile.
      </PageIntro>
      <div className="mt-6 overflow-x-auto border border-border">
        <table className="data-table min-w-[720px]">
          <thead>
            <tr>
              <th>Architecture</th>
              <th>Code</th>
              <th>ROS</th>
              <th>Summary</th>
            </tr>
          </thead>
          <tbody>
            {architectures.map((item) => (
              <tr key={item.slug}>
                <td><Link href={`/architectures/${item.slug}`}>{item.title}</Link></td>
                <td>{item.code}</td>
                <td>{item.ros_distro}</td>
                <td>{item.summary}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
