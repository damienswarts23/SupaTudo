-- Existing records remain unchanged. New clients can retry inserts safely.
alter table public."TodoList" add column request_id uuid;
alter table public."TodoList" add constraint task_request_identity unique(user_id,request_id);
