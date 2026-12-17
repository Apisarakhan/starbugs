--
-- PostgreSQL database dump
--

\restrict 5nTCXWoctceMVAEf2lXia4qVDBpWoMChtW7vrHP7wTdKdAe1qXSLd9l3RHfWCLK

-- Dumped from database version 18.4
-- Dumped by pg_dump version 18.4

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: brands; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.brands (
    "brandId" character varying(50) CONSTRAINT "brands_brandID_not_null" NOT NULL,
    "brandName" character varying(100)
);


ALTER TABLE public.brands OWNER TO postgres;

--
-- Name: cartDtl; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."cartDtl" (
    "cartId" character varying(100) NOT NULL,
    "pdId" character varying(100) NOT NULL,
    qty real,
    price real
);


ALTER TABLE public."cartDtl" OWNER TO postgres;

--
-- Name: carts; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.carts (
    "cartId" character varying(100) NOT NULL,
    "cusId" character varying(100),
    "cartDate" date,
    "cartCf" boolean DEFAULT false
);


ALTER TABLE public.carts OWNER TO postgres;

--
-- Name: members; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.members (
    "memEmail" character varying(100) NOT NULL,
    "memName" character varying(100),
    "dutyId" character varying(100) DEFAULT 'member'::character varying,
    "memHash" character varying(255),
    avatar text
);


ALTER TABLE public.members OWNER TO postgres;

--
-- Name: pdTypes; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."pdTypes" (
    "pdTypeId" character varying(50) NOT NULL,
    "pdTypeName" character varying(100)
);


ALTER TABLE public."pdTypes" OWNER TO postgres;

--
-- Name: products; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.products (
    "pdId" character varying(50) NOT NULL,
    "pdName" character varying(100),
    "pdPrice" real,
    "pdRemark" text,
    "pdTypeId" character varying,
    "brandId" character varying,
    image text,
    stock integer DEFAULT 50,
    image_back text,
    rating numeric(2,1) DEFAULT 4.9,
    rating_count integer DEFAULT 120,
    is_featured boolean DEFAULT false,
    badge_text text DEFAULT ''::text
);


ALTER TABLE public.products OWNER TO postgres;

--
-- Name: reviews; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.reviews (
    id integer NOT NULL,
    "cartId" character varying(50),
    "cusId" character varying(100),
    rating integer,
    comment text,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT reviews_rating_check CHECK (((rating >= 1) AND (rating <= 5)))
);


ALTER TABLE public.reviews OWNER TO postgres;

--
-- Name: reviews_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.reviews_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.reviews_id_seq OWNER TO postgres;

--
-- Name: reviews_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.reviews_id_seq OWNED BY public.reviews.id;


--




--
-- Name: reviews id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.reviews ALTER COLUMN id SET DEFAULT nextval('public.reviews_id_seq'::regclass);


--
-- Data for Name: brands; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.brands ("brandId", "brandName") FROM stdin;
B01	THE ARTISAN BURGER
B02	NAPOLI WOOD-FIRED
B03	TOKYO DONBURI & RAMEN
B04	BANGKOK MODERN STREET
B05	PARISIAN PASTRY & BAKERY
B06	SPECIALTY ROASTERS
\.


--
-- Data for Name: cartDtl; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."cartDtl" ("cartId", "pdId", qty, price) FROM stdin;
202609240001	002	1	2000
202609240001	001	4	1000
202610220002	004	1	149
202610220002	008	1	169
202610220002	007	1	119
202610220002	006	1	189
202610220002	005	1	139
202610220002	009	1	179
202610220002	010	1	139
202610220002	011	1	189
202610220002	012	1	119
202610220002	002	2	219
202610220002	001	3	169
202610300001	038	3	89
202610220002	003	8	289
202610230001	002	1	219
202610300001	001	1	160
202610220001	001	4	360
202610230002	001	6	160
202610230002	003	5	289
202610230005	001	1	160
202610230003	001	1	160
202610230004	038	13	89
202610230005	040	1	69
\.


--
-- Data for Name: carts; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.carts ("cartId", "cusId", "cartDate", "cartCf") FROM stdin;
202609240001	pimtha@gmail.com	2026-09-24	f
202610220001	dada@ku.com	2026-10-22	t
202610220002	dada@ku.com	2026-10-23	t
202610230001	admin@ku.th	2026-10-23	t
202610230002	admin@ku.th	2026-10-23	f
202610230003	dada@ku.com	2026-10-23	t
202610230004	dada@ku.com	2026-10-23	t
202610230005	dada@ku.com	2026-10-23	f
202610300001	bigtu@ku.th	2026-10-30	t
\.


--
-- Data for Name: members; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.members ("memEmail", "memName", "dutyId", "memHash", avatar) FROM stdin;
test@gmail.com	Test	member	$2b$10$ApNDcgMGeyfxBH.ja/VGu.QxBLrS3RMmzwDbA7FKqp0SHVpQ3.6lq	\N
test2@gmail.com	Mr.two	member	$2b$11$tT4xzCjovV/fybjUCbTjHOYmYe7x9clchEOy/TTI.sZ7xKqXYiPWG	\N
pimtha@gmail.com	dada	member	$2b$11$UQGMSmacULXkqM1ewDG5NecoH.0fCvMFipJ.j/dDzrNosR/2UYbYe	\N
pimtha2@gmail.com	dada	member	$2b$11$IHUvOqaADwepu/Bg9S8zeuXY6zrjOoQlelUs2pdqAcKQqc7BjYLdW	\N
apisara.khan@ku.th	dada04	member	$2b$11$A/hvrVzm7TkzVB.sXiCunOCpUtd4HTJGUpZfwyDoyowgQXQFhITna	\N
test01@ku.th	dada	member	$2b$11$GiVKEdmfNLi5B2ce35VoeunkHxqkuwSK4qJ68M7V0q4UNgpwjW8K2	\N
member@ku.th	ลูกค้าคนพิเศษ (Foodie Member)	member	$2b$10$4jbLklyjt0p5FoaA5cVd4.Lf596i4dRylB15/LcDPZ7mMKmdMVb0q	https://api.dicebear.com/7.x/notionists/svg?seed=FoodieVIP
dadada@ku.com	ดาด้า	admin	$2b$10$Cq7NCVltfwQ7E/eeIP33A.zqYgFMdPJLkaJYCHoEz53Gzuu00itoO	https://api.dicebear.com/7.x/avataaars/svg?seed=dadada%40ku.com
dada@ku.com	ดาด้า	member	$2b$10$PyEP3xVYPxfi1xZMm1G8TelHvEABb90ODVf9BW5R1gBN9aYj0xJFu	/uploads/1792617374092-698250189.png
bigtu@ku.th	bigtu	suspended	$2b$10$V7tQRiXP9JuNK1nNsFYgTea7lJjCQZ57bbZcj0f9XHH31knSrNaz.	https://api.dicebear.com/7.x/bottts/svg?seed=bigtu%40ku.th
b@ku.th	บิวตี้	admin	$2b$10$/A9kX4rA8X6.bsgcEWTD4uIyWpurAEnPRJCtIHePAyZBGzH/xD33a	https://api.dicebear.com/7.x/bottts/svg?seed=b%40ku.th
admin@ku.th	หัวหน้าผู้จัดการร้าน (Store Manager)	admin	$2b$10$4jbLklyjt0p5FoaA5cVd4.Lf596i4dRylB15/LcDPZ7mMKmdMVb0q	/uploads/1793338564140-428012932.png
\.


--
-- Data for Name: pdTypes; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."pdTypes" ("pdTypeId", "pdTypeName") FROM stdin;
T01	เบอร์เกอร์ & สเต็ก (Burgers & Steaks)
T02	พิซซ่าเตาถ่าน & พาสต้า (Pizza & Pasta)
T03	อาหารญี่ปุ่น & ดงบุริ (Japanese & Bowls)
T04	อาหารจานหลัก & ซิกเนเจอร์ (Mains & Grills)
T05	เบเกอรี่ & ของหวาน (Pastries & Desserts)
T06	สเปเชียลตี้คอฟฟี่ & เครื่องดื่ม (Coffee & Drinks)
\.


--
-- Data for Name: products; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.products ("pdId", "pdName", "pdPrice", "pdRemark", "pdTypeId", "brandId", image, stock, image_back, rating, rating_count, is_featured, badge_text) FROM stdin;
010	ราเมนทงคตสึหมูชาชู	139	ราเมนซุปกระดูกหมูเข้มข้นเคี่ยวนาน เสิร์ฟพร้อมหมูชาชูนุ่มละลายในปาก	T03	B03	https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=800&auto=format&fit=crop&q=80	49	https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=800&auto=format&fit=crop&q=80&fit=clip	4.9	398	f	🍜 ซุปคอลลาเจนฟินลื้ม
015	สเต็กปลาแซลมอนย่างซอสเนยเลมอน	199	สเต็กแซลมอนย่างหนังกรอบเนื้อนุ่ม ราดด้วยซอสเนยเลมอนรสสดชื่น	T04	B04	https://images.unsplash.com/photo-1467003909585-2f8a72700288?w=800&auto=format&fit=crop&q=80	25	https://images.unsplash.com/photo-1498654896293-37aacf113fd9?w=800&auto=format&fit=crop&q=80&fit=clip	4.8	180	t	🍋 สดชื่นสุขภาพดี
016	เป็ดรมควันซอสไวน์แดง	189	อกเป็ดรมควันหนังกรอบเนื้อนุ่มฉ่ำ เสิร์ฟคู่ซอสไวน์แดงและเบอร์รี่รวม	T04	B04	https://images.unsplash.com/photo-1518492104633-130d0cc84637?w=800&auto=format&fit=crop&q=80	18	https://images.unsplash.com/photo-1518492104633-130d0cc84637?w=800&auto=format&fit=crop&q=80	4.9	205	f	🍷 หรูหราดินเนอร์
005	ดับเบิ้ลชีสเบอร์เกอร์เนื้อบด	139	เนื้อบดสองชิ้นย่างแบบสแมช ประกบเชดดาร์ชีสเยิ้มสองชั้นและหอมทอดกรอบ	T01	B01	https://images.unsplash.com/photo-1586190848861-99aa4a171e90?w=800&auto=format&fit=crop&q=80	29	https://images.unsplash.com/photo-1550547660-d9450f859349?w=800&auto=format&fit=crop&q=80&fit=clip	4.9	260	f	🍔 ชีสเยิ้มฟินตาแตก
017	ครัวซองต์เนยสดไส้ครีมเห็ดทรัฟเฟิล	85	ครัวซองต์เนยฝรั่งเศสกรอบนอกนุ่มใน สอดไส้ครีมเห็ดทรัฟเฟิลหอมกรุ่น	T05	B05	https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=800&auto=format&fit=crop&q=80	40	https://images.unsplash.com/photo-1544025162-d76694265947?w=800&auto=format&fit=crop&q=80&fit=clip	4.9	330	f	🥐 เนย AOP กรอบฟู
012	ข้าวหน้าหมูทอดทงคัตสึไข่นุ่ม	119	สันนอกหมูชุบเกล็ดขนมปังทอดกรอบ ราดด้วยไข่นุ่มและน้ำซุปดาชิหอมกรุ่น	T03	B03	https://images.unsplash.com/photo-1603360946369-dc9bb6258143?w=800&auto=format&fit=crop&q=80	39	https://images.unsplash.com/photo-1603360946369-dc9bb6258143?w=800&auto=format&fit=crop&q=80	4.8	245	f	🥢 อิ่มคุ้มจุใจ
024	ช็อกโกแลตร้อนและมาร์ชแมลโลว์	75	ดาร์กช็อกโกแลตแท้ร้อนรสเข้มข้น ท็อปด้วยมาร์ชแมลโลว์ย่างไฟหอมหวาน	T06	B06	https://images.unsplash.com/photo-1542990253-0d0f5be5f0ed?w=800&auto=format&fit=crop&q=80	35	https://images.unsplash.com/photo-1547592166-23ac45744acd?w=800&auto=format&fit=crop&q=80&fit=clip	4.9	310	f	🍫 เข้มข้นอุ่นหัวใจ
027	ราเมนสึเคเมนเส้นสดซุปปลาเข้มข้น	149	เส้นราเมนสดเหนียวนุ่ม เสิร์ฟแยกกับน้ำซุปปลาแห้งเข้มข้นสไตล์โตเกียว	T03	B03	https://images.unsplash.com/photo-1591814468924-caf88d1232e1?w=800&auto=format&fit=crop&q=80	35	https://images.unsplash.com/photo-1533134242443-d4fd215305ad?w=800&auto=format&fit=crop&q=80&fit=clip	4.8	220	f	🍜 เส้นสดเหนียวนุ่ม
019	บาสก์ชีสเค้กหน้าไหม้	95	ชีสเค้กสไตล์สเปนเนื้อครีมมี่เนียนนุ่ม หอมกลิ่นไหม้คาราเมลอันเป็นเอกลักษณ์	T05	B05	https://images.unsplash.com/photo-1533134242443-d4fd215305ad?w=800&auto=format&fit=crop&q=80	30	https://images.unsplash.com/photo-1603360946369-dc9bb6258143?w=800&auto=format&fit=crop&q=80&fit=clip	4.8	260	f	🍰 เนียนนุ่มละลาย
026	พิซซ่าเตาถ่านแซลมอนรมควัน	229	พิซซ่าแป้งสดหน้าแซลมอนรมควัน ผักร็อกเก็ตป่า และครีมชีส	T02	B02	https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=800&auto=format&fit=crop&q=80	22	https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=800&auto=format&fit=crop&q=80&fit=clip	4.8	198	t	🍕 พิซซ่าหน้าแน่น
018	ช็อกโกแลตลาวาและไอศกรีมวานิลลา	109	เค้กช็อกโกแลตฟองดองต์ไส้ลาวาเยิ้ม ทานคู่กับไอศกรีมวานิลลามาดากัสการ์	T05	B05	https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=800&auto=format&fit=crop&q=80	25	https://images.unsplash.com/photo-1467003909585-2f8a72700288?w=800&auto=format&fit=crop&q=80&fit=clip	5.0	420	t	🍫 ลาวาเข้มข้นติดดาว
029	ข้าวหน้าปลาไหลญี่ปุ่นย่างซีอิ๊ว	229	ปลาไหลญี่ปุ่นย่างเตาถ่านเคลือบซอสคาบายากิหวานหอม โรยงาขาว	T03	B03	https://images.unsplash.com/photo-1569912815867-5580004c13a2?w=800&auto=format&fit=crop&q=80	20	https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=800&auto=format&fit=crop&q=80&fit=clip	5.0	430	t	🎏 หอมเตาถ่านฟินเว่อร์
030	สปาเก็ตตี้หมึกดำซีฟู้ดผัดพริกกระเทียม	179	เส้นสปาเก็ตตี้หมึกดำ ผัดกับกุ้ง ปลาหมึก หอยแมลงภู่ กระเทียมและพริกแห้ง	T02	B02	https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=800&auto=format&fit=crop&q=80	30	https://images.unsplash.com/photo-1536256263959-770b48d82b0a?w=800&auto=format&fit=crop&q=80&fit=clip	4.8	185	t	🦑 ซีฟู้ดจัดเต็ม
001	เบอร์เกอร์เนื้อวากิวทรัฟเฟิลชีส	160	เนื้อวากิวบดพรีเมียม ชีสเชดดาร์เยิ้ม ซอสเห็ดทรัฟเฟิลดำ และขนมปังบริยอชเนยสด	T01	B01	https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800&auto=format&fit=crop&q=80	26	https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800&auto=format&fit=crop&q=80&crop=entropy&cs=tinysrgb	5.0	342	f	🔥 ตัวมารดาของแทร่
031	ขนมปังเกลือเนยสดชิโอะปัง	55	ขนมปังเกลือสไตล์ญี่ปุ่น ผิวนอกกรอบเนื้อในนุ่มฉ่ำเนยสดเกรดพรีเมียม	T05	B05	https://images.unsplash.com/photo-1509440159596-0249088772ff?w=800&auto=format&fit=crop&q=80	60	https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?w=800&auto=format&fit=crop&q=80&fit=clip	4.9	360	f	🧈 หอมเนยทะลุจมูก
032	สตรอว์เบอร์รี่ช็อตเค้กครีมสด	95	สปันจ์เค้กเนื้อนุ่ม สลับชั้นด้วยครีมสดฮอกไกโดและสตรอว์เบอร์รี่สดหวานฉ่ำ	T05	B05	https://images.unsplash.com/photo-1565958011703-44f9829ba187?w=800&auto=format&fit=crop&q=80	25	https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?w=800&auto=format&fit=crop&q=80&fit=clip	4.9	290	f	🍓 หวานนุ่มละลาย
039	แซลมอนซอสแกงกะหรี่	149	แกงกะหรี่ญี่ปุ่นเคี่ยวนาน 48 ชม. รสชาติกลมกล่อมนัว 	T03	B03	https://images.unsplash.com/photo-1574484284002-952d92456975?w=800&auto=format&fit=crop&q=80	30	\N	4.9	380	f	🍛 แกงกะหรี่เข้มข้นตัวท็อป
034	พิซซ่ามาเกริต้าชีสมอสซาเรลล่าสด	169	พิซซ่าคลาสสิกสไตล์อิตาลี ซอสมะเขือเทศ มอสซาเรลล่าชีสสด และใบโหระพา	T02	B02	https://images.unsplash.com/photo-1604382355076-af4b0eb60143?w=800&auto=format&fit=crop&q=80	30	\N	4.8	210	f	🍕 ออริจินัลนาโปลี
036	ไก่ย่างสมุนไพรสไตล์เมดิเตอร์เรเนียน	159	สะโพกไก่หมักสมุนไพรสด ย่างเตาถ่านจนหนังกรอบเนื้อนุ่มชุ่มฉ่ำ	T04	B04	https://images.unsplash.com/photo-1598515214211-89d3c73ae83b?w=800&auto=format&fit=crop&q=80	30	\N	4.8	195	f	🍗 นุ่มชุ่มฉ่ำรสเข้ม
040	พิงก์เกรปฟรุตอิตาเลียนโซดา	69	น้ำเกรปฟรุตสีชมพูผสมโซดา รสชาติหวานอมเปรี้ยวซ่า สดชื่นคลายร้อน	T06	B06	https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?w=800&auto=format&fit=crop&q=80	45	\N	4.8	220	f	🍹 สดชื่นคลายร้อน
033	สเต็กเนื้อสันในเทนเดอร์ลอยน์เนยทรัฟเฟิล	299	เนื้อวัวส่วนสันในที่นุ่มที่สุด ย่างเสิร์ฟพร้อมเนยทรัฟเฟิลและผักย่าง	T01	B01	https://images.unsplash.com/photo-1558030006-450675393462?w=800&auto=format&fit=crop&q=80	15	\N	5.0	480	f	🥩 นุ่มที่สุดในสามโลก
002	พิซซ่าเตาถ่านพาร์มาแฮมทรัฟเฟิล	219	พิซซ่าแป้งสดอบเตาถ่าน ท็อปด้วยพาร์มาแฮม เห็ดทรัฟเฟิล และมอสซาเรลล่าชีส	T02	B02	https://images.unsplash.com/photo-1513104890138-7c749659a591?w=800&auto=format&fit=crop&q=80	22	https://images.unsplash.com/photo-1513104890138-7c749659a591?w=800&auto=format&fit=crop&q=80&fit=clip	4.9	289	f	✨ ตึงจัดในอิตาลี
013	ข้าวผัดมันเนื้อวากิวกะเพราเนื้อ	129	ข้าวผัดมันเนื้อหอมกลิ่นกระทะ ผัดกะเพราเนื้อรสจัดจ้านและพริกแห้ง	T04	B04	https://images.unsplash.com/photo-1627308595186-e6bb36712645?w=800&auto=format&fit=crop&q=80	35	https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=800&auto=format&fit=crop&q=80	4.9	460	f	🌶️ เผ็ดร้อนหอมกระทะ
020	ทาร์ตเลมอนเมอแรงค์	85	แป้งทาร์ตกรอบสอดไส้ครีมเลมอนรสเปรี้ยวสดชื่น ท็อปด้วยเมอแรงค์เผาไฟ	T05	B05	https://images.unsplash.com/photo-1519869325930-281384150729?w=800&auto=format&fit=crop&q=80	25	https://images.unsplash.com/photo-1579208575657-c595a05383b7?w=800&auto=format&fit=crop&q=80&fit=clip	4.7	190	f	🍋 เปรี้ยวหวานตาสว่าง
014	ซี่โครงหมูบาร์บีคิวรมควัน	249	ซี่โครงหมูอบรมควันเนื้อนุ่มร่อนจากกระดูก เคลือบซอสบาร์บีคิวรสเข้มข้น	T04	B04	https://images.unsplash.com/photo-1544025162-d76694265947?w=800&auto=format&fit=crop&q=80	20	https://images.unsplash.com/photo-1527477378370-1709403d64c0?w=800&auto=format&fit=crop&q=80&fit=clip	5.0	388	t	🍖 นุ่มร่อนกระดูก
035	ไก่ทอดซอสน้ำปลา	129	เค็มๆหวานๆสไตล์บิ้ก	T03	B03	https://images.unsplash.com/photo-1569058242253-92a9c755a0ec?w=800&auto=format&fit=crop&q=80	35	\N	4.9	315	f	🐷 สามชั้นละลายในปาก
028	สเต็กพอร์คช็อปคุโรบูตะซอสพริกไทยดำ	199	พอร์คช็อปหมูคุโรบูตะย่างเตาถ่าน เสิร์ฟพร้อมซอสพริกไทยดำและแอปเปิ้ลเชื่อม	T04	B04	https://images.unsplash.com/photo-1652378452875-5f80beafc549?w=800&auto=format&fit=crop&q=80	25	https://images.unsplash.com/photo-1544025162-d76694265947?w=800&auto=format&fit=crop&q=80	4.9	240	f	🥩 นุ่มละลายลิ้น
037	มิลเฟยสตรอว์เบอร์รี่ครีมคัสตาร์ด	99	แป้งพายพันชั้นกรอบฟู สอดไส้ครีมคัสตาร์ดวานิลลาและสตรอว์เบอร์รี่สด	T05	B05	https://images.unsplash.com/photo-1587314168485-3236d6710814?w=800&auto=format&fit=crop&q=80	25	\N	4.9	260	f	🍰 กรอบละมุนพันชั้น
007	ไก่กรอบสไปซี่ซอสเกาหลี	119	สะโพกไก่ทอดกรอบเนื้อฉ่ำ คลุกเคล้าซอสเกาหลีเผ็ดหวานและกระเทียม	T01	B01	https://images.unsplash.com/photo-1626645738196-c2a7c87a8f58?w=800&auto=format&fit=crop&q=80	44	https://images.unsplash.com/photo-1625813506062-0aeb1d7a094b?w=800&auto=format&fit=crop&q=80&fit=clip	4.7	156	f	🍗 กรอบกร๊วบแซ่บซี้ด
006	พิซซ่าสี่ชีสราดน้ำผึ้ง	189	รวมโฟร์ชีสพรีเมียม อบชีสเยิ้มกรอบ หอมหวานตัดรสด้วยน้ำผึ้งแท้	T02	B02	https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=800&auto=format&fit=crop&q=80	21	https://images.unsplash.com/photo-1593560708920-61dd98c46a4e?w=800&auto=format&fit=crop&q=80&fit=clip	4.8	174	f	🧀 ชีสระเบิดปาก
023	กาแฟสกัดเย็นโคลด์บรูว์ยูซุโซดา	79	กาแฟโคลด์บรูว์ผสมน้ำส้มยูซุและโซดา ให้รสสัมผัสหอมสดชื่นกระปรี้กระเปร่า	T06	B06	https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?w=800&auto=format&fit=crop&q=80	40	https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=800&auto=format&fit=crop&q=80&fit=clip	4.8	275	f	🍊 ซ่าสดชื่นตาสว่าง
008	พาสต้าเพสโต้กุ้งลายเสือย่าง	169	พาสต้าซอสโหระพาอิตาเลียนเพสโต้ เสิร์ฟพร้อมกุ้งลายเสือตัวโตย่างเนย	T02	B02	https://images.unsplash.com/photo-1551183053-bf91a1d81141?w=800&auto=format&fit=crop&q=80	27	https://images.unsplash.com/photo-1473093295043-cdd812d0e601?w=800&auto=format&fit=crop&q=80&fit=clip	4.9	221	f	🦐 กุ้งเด้งซอสฉ่ำ
022	มัทฉะลาเต้ชงสดเกียวโต	85	ผงมัทฉะแท้เกรดพรีเมียมจากเมืองอูจิ ชงสดตีมือกับนมสด ฟองนุ่มละมุน	T06	B06	https://images.unsplash.com/photo-1536256263959-770b48d82b0a?w=800&auto=format&fit=crop&q=80	45	https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=800&auto=format&fit=crop&q=80&fit=clip	5.0	510	f	🍵 ชาเขียวเกียวโตแท้
004	สปาเก็ตตี้คาโบนาร่าสูตรดั้งเดิม	149	เส้นสปาเก็ตตี้ผัดกับแก้มหมูรมควันกูอันชาเล่ ชีสเปโคริโน่ และไข่แดงเข้มข้น	T02	B02	https://images.unsplash.com/photo-1612874742237-6526221588e3?w=800&auto=format&fit=crop&q=80	39	https://images.unsplash.com/photo-1612874742237-6526221588e3?w=800&auto=format&fit=crop&q=80&fit=clip	4.8	195	f	🍝 นัวลืมทางกลับบ้าน
003	สเต็กเนื้อแองกัสริบอายย่างเนยกระเทียม	289	เนื้อแองกัสริบอายพรีเมียม ย่างสุกกำลังดี หอมกลิ่นเนยกระเทียมและโรสแมรี่	T01	B01	https://images.unsplash.com/photo-1546964124-0cce460f38ef?w=800&auto=format&fit=crop&q=80	12	https://images.unsplash.com/photo-1546964124-0cce460f38ef?w=800&auto=format&fit=crop&q=80	5.0	412	f	🥩 เนื้อฉ่ำแสงออกปาก
009	ข้าวหน้าเนื้อวากิวไข่ดองโชยุ	179	เนื้อวากิวสไลซ์ผัดซอสสูตรพิเศษ ท็อปด้วยไข่แดงดองโชยุและต้นหอมญี่ปุ่น	T03	B03	https://images.unsplash.com/photo-1789977968137-67d77ef9b439?w=800&auto=format&fit=crop&q=80	34	https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800&auto=format&fit=crop&q=80	5.0	512	f	👑 ตัวท็อปขายดีอันดับ 1
021	เดอร์ตี้คอฟฟี่นมสดเย็น	75	ช็อตเอสเพรสโซ่สกัดเข้มข้น ไหลรินลงบนนมสดเย็นจัดแยกชั้นสวยงาม	T06	B06	https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=800&auto=format&fit=crop&q=80	50	https://images.unsplash.com/photo-1540420773420-3366772f4999?w=800&auto=format&fit=crop&q=80&fit=clip	4.9	480	t	☕ กาแฟแยกชั้นสายชิล
025	เบอร์เกอร์เนื้อซอสไข่เค็ม	159	เนื้อฉ่ำๆ ทานคู่กับซอสไข่เค็มลาวาและผักสลัดสด	T01	B01	https://images.unsplash.com/photo-1550547660-d9450f859349?w=800&auto=format&fit=crop&q=80	25	https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=800&auto=format&fit=crop&q=80&fit=clip	4.9	290	t	🦀 ปูนิ่มทอดทั้งตัว
038	กาแฟอเมริกาโน่เย็นเมล็ดเอธิโอเปีย	89	กาแฟดริปเย็นสกัดจากเมล็ดพิเศษเอธิโอเปีย ให้กลิ่นหอมของดอกไม้และเบอร์รี่	T06	B06	https://images.unsplash.com/photo-1790947167384-550d5f9e2e51?w=800&auto=format&fit=crop&q=80	34	\N	5.0	540	f	☕ กาแฟเกอิชาอันดับ 1
011	ซูชิปลาแซลมอนสดและไข่ปลา	189	แซลมอนสดนำเข้าจากนอร์เวย์ ท็อปด้วยไข่ปลาแซลมอนอิคุระและวาซาบิสด	T03	B03	https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=800&auto=format&fit=crop&q=80	29	https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=800&auto=format&fit=crop&q=80&fit=clip	4.9	310	f	🐟 สดหวานฉ่ำว้าว
\.


--
-- Data for Name: reviews; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.reviews (id, "cartId", "cusId", rating, comment, created_at) FROM stdin;
1	202610230003	dada@ku.com	3	เทส	2026-10-23 08:02:38.118743
2	202610230004	dada@ku.com	5		2026-10-23 09:37:44.847718
3	202610220002	dada@ku.com	4		2026-10-23 22:14:48.950012
4	202610300001	bigtu@ku.th	5	ฟิน	2026-10-30 12:31:29.436208
\.


--

6730200383	อภิสรา ขันธราม	S05
\.


--
-- Name: reviews_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.reviews_id_seq', 4, true);


--
-- Name: brands brands_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.brands
    ADD CONSTRAINT brands_pkey PRIMARY KEY ("brandId");


--
-- Name: cartDtl cartDtl_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."cartDtl"
    ADD CONSTRAINT "cartDtl_pkey" PRIMARY KEY ("cartId", "pdId");


--
-- Name: carts carts_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.carts
    ADD CONSTRAINT carts_pkey PRIMARY KEY ("cartId");


--
-- Name: members members_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.members
    ADD CONSTRAINT members_pkey PRIMARY KEY ("memEmail");


--
-- Name: pdTypes pdTypes_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."pdTypes"
    ADD CONSTRAINT "pdTypes_pkey" PRIMARY KEY ("pdTypeId");


--
-- Name: products products_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.products
    ADD CONSTRAINT products_pkey PRIMARY KEY ("pdId");


--
-- Name: reviews reviews_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.reviews
    ADD CONSTRAINT reviews_pkey PRIMARY KEY (id);


--



--
-- Name: TABLE brands; Type: ACL; Schema: public; Owner: postgres
--

GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.brands TO dev;


--
-- Name: TABLE "cartDtl"; Type: ACL; Schema: public; Owner: postgres
--

GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public."cartDtl" TO dev;


--
-- Name: TABLE carts; Type: ACL; Schema: public; Owner: postgres
--

GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.carts TO dev;


--
-- Name: TABLE members; Type: ACL; Schema: public; Owner: postgres
--

GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.members TO dev;


--
-- Name: TABLE "pdTypes"; Type: ACL; Schema: public; Owner: postgres
--

GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public."pdTypes" TO dev;


--
-- Name: TABLE products; Type: ACL; Schema: public; Owner: postgres
--

GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.products TO dev;


--
--



--
-- PostgreSQL database dump complete
--

\unrestrict 5nTCXWoctceMVAEf2lXia4qVDBpWoMChtW7vrHP7wTdKdAe1qXSLd9l3RHfWCLK

