import React from 'react';
import { renderToString } from 'react-dom/server';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import App from '../src/App';
import areas from '../src/lib/western-sydney-areas.json';
import fs from 'node:fs';
const result = {};
for (const path of ['/', ...areas.map(a=>'/air-conditioning/'+a.slug+'/')]) {
 const queryClient=new QueryClient({defaultOptions:{queries:{staleTime:60000,refetchOnWindowFocus:false}}});
 result[path]=renderToString(<React.StrictMode><QueryClientProvider client={queryClient}><App staticPath={path}/></QueryClientProvider></React.StrictMode>);
}
fs.writeFileSync('wordpress-stage/prerendered.json',JSON.stringify(result));
console.log('Pre-rendered '+Object.keys(result).length+' home and area pages');
