import { isBooleanInputProps, type InputProps } from 'sanity';
import { BooleanInput } from './boolean-input';


/**
 * Studio-wide input overrides: booleans render with `BooleanInput`, the rest as default.
 * @param props - The props of any Studio input.
 * @returns The input to render.
 */
export const FormInput = (props: InputProps) =>
  isBooleanInputProps(props) ?
    <BooleanInput {...props} /> :
    props.renderDefault(props);
