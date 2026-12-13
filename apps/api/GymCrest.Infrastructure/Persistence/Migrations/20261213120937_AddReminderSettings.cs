using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace GymCrest.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class AddReminderSettings : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<int>(
                name: "GymReminderDays",
                table: "UserPreferences",
                type: "integer",
                nullable: false,
                defaultValue: 127); // existing members: same default as the entity

            migrationBuilder.AddColumn<bool>(
                name: "GymReminderEnabled",
                table: "UserPreferences",
                type: "boolean",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<string>(
                name: "GymReminderTime",
                table: "UserPreferences",
                type: "text",
                nullable: true);

            migrationBuilder.AddColumn<bool>(
                name: "ProteinReminderEnabled",
                table: "UserPreferences",
                type: "boolean",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<string>(
                name: "ProteinReminderTime",
                table: "UserPreferences",
                type: "text",
                nullable: true);

            migrationBuilder.AddColumn<bool>(
                name: "WaterReminderEnabled",
                table: "UserPreferences",
                type: "boolean",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<string>(
                name: "WaterReminderEnd",
                table: "UserPreferences",
                type: "text",
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "WaterReminderIntervalHours",
                table: "UserPreferences",
                type: "integer",
                nullable: false,
                defaultValue: 2); // existing members: same default as the entity

            migrationBuilder.AddColumn<string>(
                name: "WaterReminderStart",
                table: "UserPreferences",
                type: "text",
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "GymReminderDays",
                table: "UserPreferences");

            migrationBuilder.DropColumn(
                name: "GymReminderEnabled",
                table: "UserPreferences");

            migrationBuilder.DropColumn(
                name: "GymReminderTime",
                table: "UserPreferences");

            migrationBuilder.DropColumn(
                name: "ProteinReminderEnabled",
                table: "UserPreferences");

            migrationBuilder.DropColumn(
                name: "ProteinReminderTime",
                table: "UserPreferences");

            migrationBuilder.DropColumn(
                name: "WaterReminderEnabled",
                table: "UserPreferences");

            migrationBuilder.DropColumn(
                name: "WaterReminderEnd",
                table: "UserPreferences");

            migrationBuilder.DropColumn(
                name: "WaterReminderIntervalHours",
                table: "UserPreferences");

            migrationBuilder.DropColumn(
                name: "WaterReminderStart",
                table: "UserPreferences");
        }
    }
}
