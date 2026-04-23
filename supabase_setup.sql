-- Create menu_items table
create table public.menu_items (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  description text,
  price numeric not null,
  image_url text,
  category text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Create sales table
create table public.sales (
  id uuid default gen_random_uuid() primary key,
  total_amount numeric not null,
  items jsonb, -- array of items ordered (optional, for detailed sales)
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Set up Row Level Security (RLS)
-- Menu items are viewable by everyone, but only editable by authenticated users
alter table public.menu_items enable row level security;

create policy "Menu items are publicly viewable"
  on public.menu_items for select
  using ( true );

create policy "Only authenticated users can insert menu items"
  on public.menu_items for insert
  with check ( auth.role() = 'authenticated' );

create policy "Only authenticated users can update menu items"
  on public.menu_items for update
  using ( auth.role() = 'authenticated' );

create policy "Only authenticated users can delete menu items"
  on public.menu_items for delete
  using ( auth.role() = 'authenticated' );

-- Sales are only viewable and insertable by authenticated users (or we can let guests insert sales if they order online)
alter table public.sales enable row level security;

create policy "Anyone can insert sales (guest orders)"
  on public.sales for insert
  with check ( true );

create policy "Only authenticated users can view sales"
  on public.sales for select
  using ( auth.role() = 'authenticated' );

-- Set up Storage for Menu Images
insert into storage.buckets (id, name, public) values ('menu_images', 'menu_images', true);

-- Storage Policies
create policy "Menu images are publicly accessible."
  on storage.objects for select
  using ( bucket_id = 'menu_images' );

create policy "Anyone can upload an image (for development, restrict later)."
  on storage.objects for insert
  with check ( bucket_id = 'menu_images' );

create policy "Anyone can update their images."
  on storage.objects for update
  using ( bucket_id = 'menu_images' );

create policy "Anyone can delete their images."
  on storage.objects for delete
  using ( bucket_id = 'menu_images' );
