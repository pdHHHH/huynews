const json=(v,status=200)=>new Response(JSON.stringify(v),{status,headers:{'content-type':'application/json; charset=utf-8','cache-control':'no-store','x-content-type-options':'nosniff'}});
const clean=s=>String(s??'').trim();
const allowed=['Thời sự','Công nghệ','Kinh doanh','Đời sống','Thể thao'];
export default {async fetch(req,env){const url=new URL(req.url),path=url.pathname;
if(!path.startsWith('/api/'))return env.ASSETS.fetch(req);
try{
if(!env.DB)return json({error:'Chưa cấu hình D1 binding DB'},503);
if(path==='/api/articles'&&req.method==='GET'){
const category=clean(url.searchParams.get('category')),q=clean(url.searchParams.get('q')).slice(0,100),page=Math.min(100,Math.max(1,Number.parseInt(url.searchParams.get('page')||'1')||1));
let sql='SELECT id,title,summary,category,author,created_at FROM articles WHERE published=1',args=[];
if(category&&allowed.includes(category)){sql+=' AND category=?';args.push(category)}
if(q){sql+=' AND (title LIKE ? OR summary LIKE ?)';args.push('%'+q+'%','%'+q+'%')}
sql+=' ORDER BY created_at DESC,id DESC LIMIT 12 OFFSET ?';args.push((page-1)*12);
const rows=await env.DB.prepare(sql).bind(...args).all();return json({articles:rows.results,page});}
const match=path.match(/^\/api\/articles\/(\d+)$/);
if(match&&req.method==='GET'){const article=await env.DB.prepare('SELECT * FROM articles WHERE id=? AND published=1').bind(Number(match[1])).first();return article?json({article}):json({error:'Không tìm thấy bài viết'},404)}
if(path==='/api/admin/check'&&req.method==='POST')return authorized(req,env)?json({ok:true}):json({error:'Sai mật khẩu'},401);
if(path.startsWith('/api/admin/')){
if(!authorized(req,env))return json({error:'Không có quyền. Kiểm tra ADMIN_TOKEN.'},401);
if(path==='/api/admin/articles'&&req.method==='GET'){const rows=await env.DB.prepare('SELECT * FROM articles ORDER BY created_at DESC,id DESC LIMIT 200').all();return json({articles:rows.results})}
if(path==='/api/admin/articles'&&req.method==='POST'){
const data=await parse(req);if(!data)return json({error:'JSON không hợp lệ hoặc quá lớn'},400);const err=validate(data);if(err)return json({error:err},400);
const result=await env.DB.prepare('INSERT INTO articles(title,summary,body,category,author,published) VALUES(?,?,?,?,?,?)').bind(clean(data.title),clean(data.summary),clean(data.body),data.category,clean(data.author)||'Ban biên tập',data.published===false?0:1).run();return json({id:result.meta.last_row_id},201)}
const m=path.match(/^\/api\/admin\/articles\/(\d+)$/);if(m){const id=Number(m[1]);if(req.method==='DELETE'){await env.DB.prepare('DELETE FROM articles WHERE id=?').bind(id).run();return json({ok:true})}if(req.method==='PUT'){const data=await parse(req);if(!data)return json({error:'JSON không hợp lệ hoặc quá lớn'},400);const err=validate(data);if(err)return json({error:err},400);await env.DB.prepare('UPDATE articles SET title=?,summary=?,body=?,category=?,author=?,published=? WHERE id=?').bind(clean(data.title),clean(data.summary),clean(data.body),data.category,clean(data.author)||'Ban biên tập',data.published===false?0:1,id).run();return json({ok:true})}}
}
return json({error:'Không tìm thấy API'},404)
}catch(e){console.error(e);return json({error:'Lỗi máy chủ'},500)}
}};
function authorized(req,env){const expected=env.ADMIN_TOKEN;const supplied=req.headers.get('Authorization')||'';return typeof expected==='string'&&expected.length>=16&&supplied==='Bearer '+expected}
async function parse(req){if(Number(req.headers.get('content-length')||0)>30000)return null;const text=await req.text();if(text.length>30000)return null;try{return JSON.parse(text)}catch{return null}}
function validate(d){if(!d||typeof d!=='object')return 'Dữ liệu không hợp lệ';if(clean(d.title).length<5||clean(d.title).length>180)return 'Tiêu đề phải từ 5 đến 180 ký tự';if(clean(d.summary).length<10||clean(d.summary).length>350)return 'Tóm tắt phải từ 10 đến 350 ký tự';if(clean(d.body).length<30||clean(d.body).length>20000)return 'Nội dung phải từ 30 đến 20000 ký tự';if(!allowed.includes(d.category))return 'Danh mục không hợp lệ';if(clean(d.author).length>100)return 'Tên tác giả quá dài';return null}
