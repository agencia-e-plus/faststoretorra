// import { useProducts } from '../../hooks/useProduct';
import { SearchProps, SearchPropsSchema } from '../../sdk/vtex/search';

export interface ProductShelfProps {
	searchProps: SearchProps;
}

export const ProductShelf = (props: ProductShelfProps) => {
	console.log('GG', props);

	return <div>ProductShelf</div>;

	// const { products } = useProducts(props.searchProps);

	// only a sample for now, we need to implement the product shelf component
	// return <div>{products.map((product) => product.name)}</div>;
};

export const ProductShelfSchema: SchemaObject<ProductShelfProps> = {
	type: 'object',
	title: 'Product Shelf - Lojas Torra',
	properties: {
		searchProps: SearchPropsSchema,
	},
};
