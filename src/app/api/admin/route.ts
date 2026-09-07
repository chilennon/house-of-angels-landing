import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

// Service role client – must ONLY be used on the server
const supabaseAdmin = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const { action } = body;

        // Get the user's JWT from Authorization header
        const authHeader = req.headers.get("Authorization");
        const token = authHeader?.replace("Bearer ", "");

        if (!token) {
            return NextResponse.json({ error: "Missing auth token" }, { status: 401 });
        }

        // Verify the user is an admin using the normal client with the user's token
        const supabase = createClient(
            process.env.NEXT_PUBLIC_SUPABASE_URL!,
            process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
            {
                global: {
                    headers: { Authorization: `Bearer ${token}` },
                },
            }
        );

        const {
            data: { user },
            error: authError,
        } = await supabase.auth.getUser();

        if (authError || !user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        // Check admin role
        const { data: profile } = await supabase
            .from("profiles")
            .select("role")
            .eq("id", user.id)
            .single();

        if (profile?.role !== "admin") {
            return NextResponse.json({ error: "Forbidden" }, { status: 403 });
        }

        // Now handle the action using supabaseAdmin
        switch (action) {
            case "create-teacher": {
                const { name, email } = body;
                if (!name || !email) {
                    return NextResponse.json({ error: "Name and email required" }, { status: 400 });
                }

                const tempPin = Math.floor(100000 + Math.random() * 900000).toString();
                const tempPassword = `Teacher#${tempPin}`;

                const { data: newUser, error: createUserError } = await supabaseAdmin.auth.admin.createUser({
                    email,
                    password: tempPassword,
                    email_confirm: true,
                });

                if (createUserError || !newUser.user) {
                    return NextResponse.json({ error: createUserError?.message || "User creation failed" }, { status: 500 });
                }

                // The trigger already inserted a profile row with default role 'teacher' and empty name.
                // Now update that row with the correct name and email (email is already set by trigger, but we ensure it).
                const { error: profileError } = await supabaseAdmin
                    .from("profiles")
                    .update({ name, email, role: "teacher" })
                    .eq("id", newUser.user.id);

                if (profileError) {
                    // Rollback auth user if profile update fails
                    await supabaseAdmin.auth.admin.deleteUser(newUser.user.id);
                    return NextResponse.json({ error: profileError.message }, { status: 500 });
                }

                return NextResponse.json({ email, pin: tempPassword });
            }

            case "update-teacher": {
                const { id, name, email } = body;
                if (!id || !name || !email) {
                    return NextResponse.json({ error: "Missing fields" }, { status: 400 });
                }

                // Update profile
                const { error: profileError } = await supabaseAdmin
                    .from("profiles")
                    .update({ name, email })
                    .eq("id", id);

                if (profileError) {
                    return NextResponse.json({ error: profileError.message }, { status: 500 });
                }

                // Update auth email if changed (optional, but keep in sync)
                // We won't update password here.
                return NextResponse.json({ success: true });
            }

            case "delete-teacher": {
                const { id } = body;
                if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

                // Delete auth user (cascade will delete profile)
                const { error: authDeleteError } = await supabaseAdmin.auth.admin.deleteUser(id);
                if (authDeleteError) {
                    return NextResponse.json({ error: authDeleteError.message }, { status: 500 });
                }
                return NextResponse.json({ success: true });
            }

            case "create-class": {
                const { name, session, term } = body;
                if (!name || !session || !term) {
                    return NextResponse.json({ error: "Missing fields" }, { status: 400 });
                }

                const { data, error } = await supabaseAdmin
                    .from("classes")
                    .insert([{ name, session, term, teacher_id: null }])
                    .select()
                    .single();

                if (error) return NextResponse.json({ error: error.message }, { status: 500 });
                return NextResponse.json({ class: data });
            }

            case "update-class": {
                const { id, name, session, term } = body;
                if (!id || !name || !session || !term) {
                    return NextResponse.json({ error: "Missing fields" }, { status: 400 });
                }

                const { error } = await supabaseAdmin
                    .from("classes")
                    .update({ name, session, term })
                    .eq("id", id);

                if (error) return NextResponse.json({ error: error.message }, { status: 500 });
                return NextResponse.json({ success: true });
            }

            case "delete-class": {
                const { id } = body;
                if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

                const { error } = await supabaseAdmin.from("classes").delete().eq("id", id);
                if (error) return NextResponse.json({ error: error.message }, { status: 500 });
                return NextResponse.json({ success: true });
            }

            case "assign-teacher": {
                const { classId, teacherId } = body;
                if (!classId) return NextResponse.json({ error: "Missing classId" }, { status: 400 });

                const { error } = await supabaseAdmin
                    .from("classes")
                    .update({ teacher_id: teacherId || null })
                    .eq("id", classId);

                if (error) return NextResponse.json({ error: error.message }, { status: 500 });
                return NextResponse.json({ success: true });
            }

            case "create-student": {
                const { name, reg_no, class_id, gender, age } = body;
                if (!name || !reg_no) {
                    return NextResponse.json({ error: "Name and reg_no required" }, { status: 400 });
                }

                const { data, error } = await supabaseAdmin
                    .from("students")
                    .insert([{ name, reg_no, class_id: class_id || null, gender, age }])
                    .select()
                    .single();

                if (error) return NextResponse.json({ error: error.message }, { status: 500 });
                return NextResponse.json({ student: data });
            }

            case "update-student": {
                const { id, name, reg_no, class_id, gender, age } = body;
                if (!id || !name || !reg_no) {
                    return NextResponse.json({ error: "Missing fields" }, { status: 400 });
                }

                const { error } = await supabaseAdmin
                    .from("students")
                    .update({ name, reg_no, class_id: class_id || null, gender, age })
                    .eq("id", id);

                if (error) return NextResponse.json({ error: error.message }, { status: 500 });
                return NextResponse.json({ success: true });
            }

            case "delete-student": {
                const { id } = body;
                if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

                const { error } = await supabaseAdmin.from("students").delete().eq("id", id);
                if (error) return NextResponse.json({ error: error.message }, { status: 500 });
                return NextResponse.json({ success: true });
            }

            default:
                return NextResponse.json({ error: "Invalid action" }, { status: 400 });
        }
    } catch (err) {
        console.error(err);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}