-- migrate:up

-- Create 10 realistic users
insert into "User" (username)
select lower(f || '.' || l) as username
from (
    select
        (array['Alice','Bob','Charlie','Diana','Ethan','Fiona','George','Hannah','Ian','Julia'])[g] as f,
        (array['Smith','Johnson','Brown','Taylor','Anderson','Thomas','Moore','Martin','Lee','Clark'])[g] as l
    from generate_series(1, 10) as g
) names;

-- Create 1-5 posts per user with random titles
insert into "Post" ("userId", title)
select u.id,
       initcap(
           array_to_string(
               array[
                   (array['Amazing','Cool','Funny','Interesting','Weird','Great','Mysterious'])[floor(random()*7+1)::int],
                   (array['Story','Adventure','Experience','Event','Idea','Thought','Moment'])[floor(random()*7+1)::int],
                   (array['Today','Yesterday','Now','Forever','Always','Sometimes','Never'])[floor(random()*7+1)::int]
               ],
               ' '
           )
       ) as title
from "User" u
join lateral (
    select generate_series(1, (floor(random() * 5 + 1))::int) as post_num
) p on true;

-- migrate:down

