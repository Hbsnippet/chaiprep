import { BASE_PATH } from '@/lib/site';

/* The first version of the site kept every page behind a #: #lesson-joins, #q-dept-headcount and so on. Those links are
   already shared, so the home page sends them to the new address before it shows anything. Login answers also start with #. */
const NEW: Record<string, string> = {
  learn: 'lessons', practice: 'problems', problems: 'problems', data: 'datasets', interview: 'interview', mock: 'mock',
  progress: 'progress', types: 'sql-types', 'path-da': 'lessons', 'path-ba': 'business-analyst', 'data-mine': 'datasets/your-csv',
}; // prettier-ignore
const NEW_WITH_ID: Record<string, string> = {
  lesson: 'lessons',
  q: 'problems',
  say: 'interview',
  data: 'datasets',
  test: 'test',
};

export const oldLinksScript = `(function(){
var h=location.hash.slice(1),base=${JSON.stringify(BASE_PATH)},a=${JSON.stringify(NEW)},b=${JSON.stringify(NEW_WITH_ID)},to;
if(!h)return;
if(/(^|&)(access_token|error_description)=/.test(h)){location.replace(base+'/progress/#'+h);return}
if(a.hasOwnProperty(h))to=a[h];
else{var m=/^([a-z]+)-([a-z0-9-]+)$/.exec(h);if(m&&b.hasOwnProperty(m[1]))to=b[m[1]]+'/'+m[2]}
if(to)location.replace(base+'/'+to+'/');
})()`;
