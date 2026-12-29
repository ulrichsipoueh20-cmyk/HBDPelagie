-- À coller en entier dans Supabase > SQL Editor, puis "Run" (une seule fois)
create table public.invites (
  id uuid primary key default gen_random_uuid(),
  nom text not null check (char_length(nom) between 1 and 120),
  reponse text not null default 'attente' check (reponse in ('attente','oui','non')),
  cree timestamptz not null default now(),
  envoye timestamptz,
  entree timestamptz
);
create table public.secret (cle text primary key);
insert into public.secret values (replace(gen_random_uuid()::text,'-',''));

-- vrai seulement si la demande porte la clé secrète de l'administrateur
create function public.est_admin() returns boolean language sql stable security definer set search_path = '' as
$$ select exists(select 1 from public.secret
   where cle = nullif(current_setting('request.headers', true), '')::json->>'x-cle-admin') $$;

alter table public.invites enable row level security;
alter table public.secret enable row level security;
create policy "admin seulement" on public.invites for all to anon
  using (public.est_admin()) with check (public.est_admin());
revoke all on public.invites, public.secret from anon, authenticated;
grant select, insert, update, delete on public.invites to anon;

-- Un invité ne peut que lire SA carte et répondre, avec le code de son lien
create function public.voir_invitation(p_id uuid) returns table(nom text, reponse text, entree timestamptz)
language sql stable security definer set search_path = '' as
$$ select i.nom, i.reponse, i.entree from public.invites i where i.id = p_id $$;

create function public.repondre(p_id uuid, p_reponse text) returns boolean
language plpgsql security definer set search_path = '' as
$$ begin
  if p_reponse not in ('oui','non') then return false; end if;
  update public.invites set reponse = p_reponse where id = p_id and entree is null;
  return found;
end $$;

grant execute on function public.voir_invitation(uuid), public.repondre(uuid,text), public.est_admin() to anon;

-- Le résultat affiché est VOTRE CLÉ SECRÈTE : copiez-la et gardez-la pour vous
select cle as cle_secrete_admin from public.secret;
