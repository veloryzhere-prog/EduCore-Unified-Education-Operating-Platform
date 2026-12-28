-- Add covering indexes for verified foreign keys; preserve all access predicates.
CREATE INDEX IF NOT EXISTS "ec_audit_fk_class_sessions_1" ON public."ec_class_sessions" ("faculty_id");
CREATE INDEX IF NOT EXISTS "ec_audit_fk_content_reviews_2" ON public."ec_content_reviews" ("org_id", "batch_id");
CREATE INDEX IF NOT EXISTS "ec_audit_fk_content_reviews_3" ON public."ec_content_reviews" ("reviewed_by");
CREATE INDEX IF NOT EXISTS "ec_audit_fk_content_reviews_4" ON public."ec_content_reviews" ("submitted_by");
CREATE INDEX IF NOT EXISTS "ec_audit_fk_payment_orders_5" ON public."ec_payment_orders" ("invoice_id");
CREATE INDEX IF NOT EXISTS "ec_audit_fk_payment_orders_6" ON public."ec_payment_orders" ("listing_id");
CREATE INDEX IF NOT EXISTS "ec_audit_fk_payment_orders_7" ON public."ec_payment_orders" ("org_id", "batch_id");
CREATE INDEX IF NOT EXISTS "ec_audit_fk_promotions_8" ON public."ec_promotions" ("approved_by");
CREATE INDEX IF NOT EXISTS "ec_audit_fk_promotions_9" ON public."ec_promotions" ("org_id", "source_batch", "student_id");
CREATE INDEX IF NOT EXISTS "ec_audit_fk_promotions_10" ON public."ec_promotions" ("org_id", "target_batch", "student_id");
CREATE INDEX IF NOT EXISTS "ec_audit_fk_push_deliveries_11" ON public."ec_push_deliveries" ("session_id");
CREATE INDEX IF NOT EXISTS "ec_audit_fk_refund_requests_12" ON public."ec_refund_requests" ("access_reviewed_by");
CREATE INDEX IF NOT EXISTS "ec_audit_fk_refund_requests_13" ON public."ec_refund_requests" ("payer_id");
CREATE INDEX IF NOT EXISTS "ec_audit_fk_refund_requests_14" ON public."ec_refund_requests" ("reviewed_by");
CREATE INDEX IF NOT EXISTS "ec_audit_fk_reminder_delivery_15" ON public."ec_reminder_delivery" ("session_id");

-- Cache statement-stable auth claims without changing policy semantics.
ALTER POLICY "attempt_read" ON public."ec_exam_attempts" USING ((educore_private.can_manage_learning_batch(org_id, batch_id) OR ((user_id = (SELECT auth.uid())) AND educore_private.is_learning_student(org_id, batch_id)))) ;
ALTER POLICY "submission_create" ON public."ec_assignment_submissions"  WITH CHECK (((user_id = (SELECT auth.uid())) AND educore_private.is_learning_student(org_id, batch_id) AND (EXISTS ( SELECT 1
   FROM ec_assignments a
  WHERE ((a.id = ec_assignment_submissions.assignment_id) AND a.published AND (a.due_at > clock_timestamp()))))));
ALTER POLICY "submission_read" ON public."ec_assignment_submissions" USING ((educore_private.can_manage_learning_batch(org_id, batch_id) OR ((user_id = (SELECT auth.uid())) AND educore_private.is_learning_student(org_id, batch_id)))) ;
ALTER POLICY "discussion_create" ON public."ec_discussions"  WITH CHECK (((author_id = (SELECT auth.uid())) AND (educore_private.can_manage_learning_batch(org_id, batch_id) OR educore_private.is_learning_student(org_id, batch_id))));
ALTER POLICY "reply_create" ON public."ec_discussion_replies"  WITH CHECK (((author_id = (SELECT auth.uid())) AND (educore_private.can_manage_learning_batch(org_id, batch_id) OR educore_private.is_learning_student(org_id, batch_id)) AND (EXISTS ( SELECT 1
   FROM ec_discussions d
  WHERE ((d.id = ec_discussion_replies.discussion_id) AND (NOT d.locked))))));
ALTER POLICY "ec_promotion_read" ON public."ec_promotions" USING ((educore_private.has_role(org_id, ARRAY['owner'::ec_role, 'admin'::ec_role]) OR ((student_id = (SELECT auth.uid())) AND educore_private.is_member(org_id)) OR educore_private.verified_guardian(org_id, student_id))) ;
ALTER POLICY "ec_review_read" ON public."ec_content_reviews" USING ((educore_private.has_role(org_id, ARRAY['owner'::ec_role, 'admin'::ec_role]) OR ((submitted_by = (SELECT auth.uid())) AND educore_private.can_manage_learning_batch(org_id, batch_id)))) ;
ALTER POLICY "ec_refund_read" ON public."ec_refund_requests" USING ((((payer_id = (SELECT auth.uid())) AND educore_private.is_member(org_id)) OR ((((SELECT auth.jwt()) ->> 'aal'::text) = 'aal2'::text) AND educore_private.has_role(org_id, ARRAY['owner'::ec_role, 'admin'::ec_role, 'finance'::ec_role])))) ;
