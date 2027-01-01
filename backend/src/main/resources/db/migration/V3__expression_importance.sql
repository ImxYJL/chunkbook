-- 표현의 중요도. 이미 저장한 표현은 모두 보통이 된다.
alter table expression add column importance int not null default 1; -- 1 보통, 2 중요, 3 필수
