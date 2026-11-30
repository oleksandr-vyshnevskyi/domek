type Section = { title: string; body: React.ReactNode };

type Props = { title: string; intro: string; sections: Section[] };

export default function TextPage({ title, intro, sections }: Props) {
  return (
    <article className="mx-auto flex max-w-[720px] flex-col gap-8 py-10 sm:py-14">
      <header className="flex flex-col gap-3">
        <h1 className="text-[34px] leading-tight">{title}</h1>
        <p className="text-[17px] leading-relaxed text-muted-foreground">{intro}</p>
      </header>
      {sections.map((section) => (
        <section key={section.title} className="flex flex-col gap-2.5">
          <h2 className="text-[22px]">{section.title}</h2>
          <div className="flex flex-col gap-2.5 leading-relaxed">{section.body}</div>
        </section>
      ))}
    </article>
  );
}
