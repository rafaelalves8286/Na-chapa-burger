// Ambiente de DESENVOLVIMENTO (ng serve).
// useMock = true  -> os services usam dados falsos (não precisa do back).
// useMock = false -> os services chamam a API Spring Boot em apiUrl.
export const environment = {
  production: false,
  apiUrl: 'http://localhost:8080/api',
  useMock: false, // true = dados falsos no navegador | false = usa a API Spring em apiUrl
};
