// Public, secret-free deployment route probe: reports ONLY route reachability.
export default function handler(req,res){
  res.setHeader('Cache-Control','no-store');
  res.setHeader('Content-Type','application/json; charset=utf-8');
  if(req.method!=='GET'){res.setHeader('Allow','GET');return res.status(405).json({status:'method_not_allowed'});}
  return res.status(200).json({status:'reachable'});
}
