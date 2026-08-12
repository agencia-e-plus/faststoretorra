import { useMemo, useState } from 'react';

import { useDevice } from '../../../hooks/useDevice';
import { Section, type SectionProps } from '../../ui/Section';

export interface VideoItem {
	videoKey: string;
	date: string;
	theme: string;
	description: string;
}

export interface VideoGridProps {
	sectionProps: SectionProps;
	backgroundSrc?: string;
	mainVideoKey?: string;
	title?: string;
	videos?: VideoItem[];
}

const chunk = <T,>(items: T[], size: number): T[][] => {
	if (size <= 0) return [items];
	const out: T[][] = [];
	for (let i = 0; i < items.length; i += size) out.push(items.slice(i, i + size));
	return out;
};

const formatDate = (value: string): string => {
	const date = new Date(value);
	if (Number.isNaN(date.getTime())) return '';
	return date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
};

const VideoLazyLoad = ({ videoKey, alt, disabled }: { videoKey: string; alt: string; disabled?: boolean }) => {
	const [playing, setPlaying] = useState(false);

	return (
		<div className="relative aspect-[16/9] w-full overflow-hidden rounded-[10px]">
			{playing ? (
				<iframe
					className="h-full w-full"
					src={`https://www.youtube.com/embed/${videoKey}?autoplay=1`}
					title={alt}
					loading="lazy"
					allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
					allowFullScreen
				/>
			) : (
				<button
					type="button"
					aria-label={alt}
					disabled={disabled}
					onClick={() => !disabled && setPlaying(true)}
					className="group block h-full w-full disabled:cursor-default"
				>
					<img
						src={`https://img.youtube.com/vi/${videoKey}/hqdefault.jpg`}
						alt={alt}
						className="h-full w-full object-cover"
						loading="lazy"
						decoding="async"
					/>
					{!disabled ? (
						<span className="absolute inset-0 flex items-center justify-center bg-black/20 transition group-hover:bg-black/30">
							<span className="border-l-primary-700 ml-1 h-0 w-0 border-y-[12px] border-l-[20px] border-y-transparent" />
						</span>
					) : null}
				</button>
			)}
		</div>
	);
};

export const VideoGrid = ({ sectionProps, backgroundSrc, mainVideoKey, title, videos = [] }: VideoGridProps) => {
	const [page, setPage] = useState(0);
	const { isMobile } = useDevice();
	const perPage = isMobile ? 8 : 15;
	const pages = useMemo(() => chunk(videos, perPage), [videos, perPage]);
	const current = pages[page] ?? [];
	const now = new Date();

	return (
		<Section {...sectionProps}>
			<div
				className="relative w-full p-4"
				style={{
					background: backgroundSrc ? `url(${backgroundSrc}) no-repeat center center` : undefined,
					backgroundSize: 'cover',
				}}
			>
				<div className="mx-auto flex w-full max-w-[1222px] justify-center rounded-[5px] bg-white px-4 pt-4">
					<div className="flex min-h-full w-full max-w-[930px] flex-col gap-6">
						{mainVideoKey ? <VideoLazyLoad videoKey={mainVideoKey} alt="live lojas torra" /> : null}

						{title ? <h3 className="font-lato text-neutral-0 text-lg font-bold">{title}</h3> : null}

						<div className="grid grid-cols-2 gap-x-8 gap-y-8 overflow-hidden min-[480px]:grid-cols-3 sm:grid-cols-4 md:grid-cols-5">
							{current.map((video, index) => {
								const videoDate = new Date(video.date);
								const upcoming = videoDate > now;
								const formatted = formatDate(video.date);
								return (
									<div
										key={`${video.videoKey}-${index}`}
										className="flex max-w-[160px] flex-col gap-[7px]"
									>
										<VideoLazyLoad
											videoKey={video.videoKey}
											alt={video.description}
											disabled={upcoming}
										/>
										{upcoming ? (
											<div>
												<span className="font-lato text-primary-700 block text-sm leading-tight font-extrabold">
													EM BREVE
												</span>
												<span className="font-lato text-neutral-1 mt-4 block text-sm leading-tight">
													<strong>Disponível </strong>
													{formatted}
												</span>
											</div>
										) : (
											<div>
												<span className="font-lato text-neutral-1 block text-sm leading-tight">
													<strong>Data: </strong>
													{formatted}
												</span>
												<span className="font-lato text-neutral-1 block text-sm leading-tight">
													<strong>Tema: </strong>
													{video.theme}
												</span>
												<span className="font-lato text-neutral-1 block text-sm leading-tight">
													<strong>Descrição: </strong>
													{video.description}
												</span>
											</div>
										)}
									</div>
								);
							})}
						</div>

						{pages.length > 1 ? (
							<div className="mb-5 flex items-center justify-center gap-4">
								<button
									type="button"
									className="text-primary-700 disabled:opacity-30"
									disabled={page === 0}
									onClick={() => setPage((p) => Math.max(0, p - 1))}
								>
									Anterior
								</button>
								<span className="font-lato text-neutral-1 text-sm">
									{page + 1} / {pages.length}
								</span>
								<button
									type="button"
									className="text-primary-700 disabled:opacity-30"
									disabled={page >= pages.length - 1}
									onClick={() => setPage((p) => Math.min(pages.length - 1, p + 1))}
								>
									Próximo
								</button>
							</div>
						) : null}
					</div>
				</div>
			</div>
		</Section>
	);
};
