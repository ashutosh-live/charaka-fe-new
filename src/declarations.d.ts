declare module '*.png';
declare module '*.jpg';
declare module '*.svg';
declare module 'socket-io-client';
declare module 'react-socket-io' {
  const content: string;
  export default content;
}

declare type Omit<T, K extends keyof T> = Pick<T, Exclude<keyof T, K>>;
declare type PartialBy<T, K extends keyof T> = Omit<T, K> & Partial<Pick<T, K>>;
