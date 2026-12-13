import ts from 'typescript-eslint'
export default [...ts.configs.recommended, {rules:{
  '@typescript-eslint/consistent-type-assertions':['error',{assertionStyle:'never'}],
  'no-console':'error'
}}]
