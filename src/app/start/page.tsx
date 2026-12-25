import Link from "next/link";
import { PageIntro } from "@/components/page-intro";
import { START_FAQ, START_STEPS } from "@/lib/library";

export const metadata = { title: "Start" };

export default function StartPage() {
  return (
    <div className="shell py-8">
      <PageIntro kicker="Start here" title="A practical path into robot software">
        Learn the software tools, get enough math to read a tutorial, practise in a simulator, finish ROS 2, then reproduce one documented demo. The catalog and workbench stay available while you do that.
      </PageIntro>

      <section className="float-card mt-6 p-5">
        <p className="text-xs font-medium text-muted-foreground">Direct answer</p>
        <h2 className="mt-1 text-lg">What is the first useful sequence?</h2>
        <p className="mt-3 max-w-3xl text-sm leading-6 text-muted-foreground">
          Start with Linux, Git, and Python. Pair a supported ROS 2 release, practise in a recorded simulator, finish one course and the ROS 2 track, then reproduce one beginner demo. Pick a domain and size hardware after that loop works. Collecting stacks before one demo runs is the usual stall.
        </p>
      </section>

      <section className="mt-10">
        <h2 className="text-lg">Seven steps</h2>
        <ol className="mt-4 grid gap-3">
          {START_STEPS.map((step) => (
            <li key={step.n} className="float-card p-5">
              <p className="font-mono text-[11px] text-muted-foreground">{step.n}</p>
              <h3 className="mt-1 text-base">{step.title}</h3>
              <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">{step.detail}</p>
              <Link href={step.href} className="mt-3 inline-block text-sm text-primary hover:underline">{step.label}</Link>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-10">
        <h2 className="text-lg">Common stalls</h2>
        <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm leading-6 text-muted-foreground">
          <li>Saving many stacks and finishing none of the tracks.</li>
          <li>Jumping to embodied AI before frames, inertia, and a simulator check make sense.</li>
          <li>Buying a robot before the same workflow runs in simulation.</li>
          <li>Starting a new project on an ended ROS release because an old tutorial still installs it.</li>
        </ul>
      </section>

      <section className="mt-10">
        <h2 className="text-lg">Browse by topic</h2>
        <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          <Link href="/library#foundations" className="float-card p-5 hover:-translate-y-0.5">
            <h3 className="text-base">Foundations</h3>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">Linux, Git, Python, C++, Docker, and the ROS 2 install docs.</p>
          </Link>
          <Link href="/library#courses" className="float-card p-5 hover:-translate-y-0.5">
            <h3 className="text-base">Courses</h3>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">University courses, Robot Academy, and the domain lecture pages.</p>
          </Link>
          <Link href="/library#docs" className="float-card p-5 hover:-translate-y-0.5">
            <h3 className="text-base">Official docs</h3>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">ROS 2, Nav2, MoveIt 2, ros2_control, Gazebo, PX4, and the frame REPs.</p>
          </Link>
          <Link href="/collections/beginner-robotics-engineering-starter-kit" className="float-card p-5 hover:-translate-y-0.5">
            <h3 className="text-base">Beginner kit</h3>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">Documentation, a simulator, and starter platforms in one set.</p>
          </Link>
        </div>
      </section>

      <section className="mt-10 pb-6">
        <h2 className="text-lg">Questions</h2>
        <div className="mt-4 grid gap-3">
          {START_FAQ.map((item) => (
            <details key={item.q} className="float-card px-5 py-4">
              <summary className="cursor-pointer text-sm font-medium">{item.q}</summary>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">{item.a}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
