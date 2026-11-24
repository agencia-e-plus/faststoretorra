import { useMemo } from 'react';

import { useMatching } from '../../../hooks/useMatching';
import { Icon } from '../../ui/Icon';
import { RichText } from '../../ui/RichText';
import { Section } from '../../ui/Section';
import type { FAQV2Entry, FAQV2Props, FAQV2Question } from './faq-v2.types';

const EMPTY_FAQ_LIST: FAQV2Entry[] = [];

const FAQV2QuestionItem = ({ question, answer }: FAQV2Question) => {
	return (
		<details className="group border-neutral-3 flex flex-col overflow-hidden rounded-md border">
			<summary className="hover:bg-grey-200 group-open:bg-grey-200 flex cursor-pointer items-center justify-between p-4">
				<p className="text-neutral-0 font-lato font-bold">{question}</p>
				<Icon
					id="ArrowDown"
					width={17}
					height={8}
					className="text-neutral-0 rotate-0 transition-all duration-400 ease-in-out group-open:rotate-180"
				/>
			</summary>
			<div className="p-4">
				<RichText content={answer} className="font-lato text-neutral-1 leading-7 [&_img]:max-w-full" />
			</div>
		</details>
	);
};

const FAQV2Group = ({ title, description, questions }: FAQV2Entry) => {
	if (!questions.length) {
		return null;
	}

	return (
		<div className="flex flex-col gap-4">
			{title ? (
				<div className="bg-secondary-700 flex justify-center p-4">
					<div className="flex w-full max-w-[1222px] flex-col gap-2">
						<h2 className="font-lato text-xl font-bold text-white">{title}</h2>
						{description ? <p className="font-lato text-base text-white">{description}</p> : null}
					</div>
				</div>
			) : null}

			<div className="flex justify-center px-4">
				<div className="flex w-full max-w-[1222px] flex-col gap-3">
					{questions.map((item, index) => (
						<FAQV2QuestionItem key={`${item.question}-${index}`} {...item} />
					))}
				</div>
			</div>
		</div>
	);
};

const FAQV2JsonLd = ({ faqList }: { faqList: FAQV2Entry[] }) => {
	const jsonLd = useMemo(
		() =>
			JSON.stringify({
				'@context': 'https://schema.org',
				'@type': 'FAQPage',
				mainEntity: faqList.flatMap(({ questions }) =>
					questions.map(({ question, answer }) => ({
						'@type': 'Question',
						name: question,
						acceptedAnswer: {
							'@type': 'Answer',
							text: answer,
						},
					})),
				),
			}),
		[faqList],
	);

	return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />;
};

export const FAQV2 = ({ sectionProps, faqList }: FAQV2Props) => {
	// Item recém-criado no CMS chega como `{}`: sem matcher casa com toda URL e, sem `questions`,
	// derrubaria o SSR de todas as páginas que usam o bloco. O mesmo vale para perguntas: uma pergunta
	// envolta em flag multivariate cuja regra não casa (ex.: `never`) chega como `null`/`undefined`.
	const validFaqs = useMemo(
		() =>
			(faqList ?? EMPTY_FAQ_LIST)
				.map((faq) =>
					faq ? { ...faq, questions: (faq.questions ?? []).filter((item) => item?.question) } : faq,
				)
				.filter((faq) => faq?.questions?.length),
		[faqList],
	);
	const matchedFaqs = useMatching(validFaqs);

	if (!matchedFaqs.length) {
		return null;
	}

	return (
		<Section {...sectionProps}>
			<FAQV2JsonLd faqList={matchedFaqs} />
			<div className="my-16 flex flex-col gap-16">
				{matchedFaqs.map((faq, index) => (
					<FAQV2Group key={`${faq.title ?? 'faq'}-${index}`} {...faq} />
				))}
			</div>
		</Section>
	);
};
