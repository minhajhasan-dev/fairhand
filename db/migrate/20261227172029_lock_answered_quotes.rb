# The model refuses to change an answered quote. These triggers make the database
# refuse too, whatever code or console asks.
class LockAnsweredQuotes < ActiveRecord::Migration[8.1]
  def up
    execute <<~SQL
      CREATE FUNCTION refuse_answered_quote_change() RETURNS trigger LANGUAGE plpgsql AS $$
      BEGIN
        IF OLD.status IN ('accepted', 'declined') THEN
          RAISE EXCEPTION 'quote % has been answered and cannot change', OLD.id USING ERRCODE = 'check_violation';
        END IF;
        RETURN NEW;
      END $$;

      CREATE TRIGGER quotes_locked BEFORE UPDATE ON quotes
        FOR EACH ROW EXECUTE FUNCTION refuse_answered_quote_change();

      CREATE FUNCTION refuse_answered_line_change() RETURNS trigger LANGUAGE plpgsql AS $$
      DECLARE
        parent_status text;
        parent_id bigint := CASE WHEN TG_OP = 'DELETE' THEN OLD.quote_id ELSE NEW.quote_id END;
      BEGIN
        -- Waits for an acceptance that is in progress. A deleted quote has no row, so its lines may go.
        SELECT status INTO parent_status FROM quotes WHERE id = parent_id FOR SHARE;
        IF parent_status IN ('accepted', 'declined') THEN
          RAISE EXCEPTION 'quote % has been answered and its lines cannot change', parent_id USING ERRCODE = 'check_violation';
        END IF;
        IF TG_OP = 'UPDATE' AND OLD.quote_id <> NEW.quote_id THEN
          RAISE EXCEPTION 'a line cannot move to another quote' USING ERRCODE = 'check_violation';
        END IF;
        RETURN CASE WHEN TG_OP = 'DELETE' THEN OLD ELSE NEW END;
      END $$;

      CREATE TRIGGER line_items_locked BEFORE INSERT OR UPDATE OR DELETE ON line_items
        FOR EACH ROW EXECUTE FUNCTION refuse_answered_line_change();
    SQL
  end

  def down
    execute <<~SQL
      DROP TRIGGER line_items_locked ON line_items;
      DROP TRIGGER quotes_locked ON quotes;
      DROP FUNCTION refuse_answered_line_change();
      DROP FUNCTION refuse_answered_quote_change();
    SQL
  end
end
