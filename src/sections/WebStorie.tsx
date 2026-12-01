/**
 * Deco section for `WebStorie`. The exported `Props` interface IS the CMS
 * schema — Deco infers `.deco/meta.gen.json` from these types.
 */
import { WebStorie } from '../components/sections/web-storie';

/**
 * @title WebStorie - Lojas Torra
 * @description Exibe o Torra Stories neste lugar da página.
 */
export interface Props {}

export default function WebStorieSection(_props: Props) {
	return <WebStorie />;
}
